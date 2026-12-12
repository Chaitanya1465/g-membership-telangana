import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { isRoleAllowed, isGymAccessAllowed, type Subscription, type Gym } from "@fitpass/shared";
import { principalFromHeaders } from "./auth";
import { findGyms, findPlans, healthCheck, pool } from "./db";

const json = (status: number, body: unknown): HttpResponseInit =>
  ({ status, jsonBody: body, headers: { "content-type": "application/json" } });

app.http("health", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "v1/health",
  handler: async () => json(200, { status: "ok" })
});

app.http("dbHealth", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "v1/health/db",
  handler: async () => {
    try {
      return json(200, await healthCheck());
    } catch {
      return json(503, { ok: false });
    }
  }
});

app.http("gymsSearch", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "v1/search/gyms",
  handler: async (req) => {
    const city = req.query.get("city");
    if (city && city !== "Hyderabad" && city !== "Warangal") {
      return json(400, { error: "Only Hyderabad and Warangal are launch cities" });
    }
    try {
      return json(200, { cities: ["Hyderabad", "Warangal"], gyms: await findGyms(city || undefined) });
    } catch {
      return json(503, { cities: ["Hyderabad", "Warangal"], gyms: [], error: "Database unavailable" });
    }
  }
});

app.http("gymRegistration", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "v1/gyms",
  handler: async (req) => {
    const body = await req.json() as { name?: string; city?: string; area?: string; facilities?: string[]; ownerId?: string };
    if (!body.name || !body.city || !body.area || !["Hyderabad", "Warangal"].includes(body.city)) {
      return json(400, { error: "name, area, and an approved launch city are required" });
    }
    try {
      const owner = await pool.query(
        `insert into users (entra_subject, role, name)
         values ($1, 'gym-owner', $2)
         on conflict (entra_subject) do update set name = excluded.name
         returning id`,
        [body.ownerId || `local-owner-${crypto.randomUUID()}`, body.name + " owner"]
      );
      const gym = await pool.query(
        `insert into gyms (owner_id, name, city, area, status, facilities)
         values ($1,$2,$3,$4,'pending',$5)
         returning id, owner_id as "ownerId", name, city, area, status, facilities, rating`,
        [owner.rows[0].id, body.name, body.city, body.area, JSON.stringify(body.facilities || [])]
      );
      await pool.query(
        `insert into partner_applications (gym_id, status) values ($1,'pending')`,
        [gym.rows[0].id]
      );
      return json(201, gym.rows[0]);
    } catch {
      return json(503, { error: "Database unavailable" });
    }
  }
});

app.http("plans", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "v1/plans",
  handler: async (req) => {
    const city = req.query.get("city") || undefined;
    if (city && city !== "Hyderabad" && city !== "Warangal") {
      return json(400, { error: "Only Hyderabad and Warangal are launch cities" });
    }
    let plans: unknown[] = [];
    try { plans = await findPlans(city); } catch { /* catalog remains available when DB is not running */ }
    if (plans.length) return json(200, plans);
    return json(200, [
      { id: null, duration: "monthly", name: "Monthly", pricePaise: null, city: city || "Hyderabad" },
      { id: null, duration: "quarterly", name: "Quarterly", pricePaise: null, city: city || "Hyderabad" },
      { id: null, duration: "six-month", name: "Six months", pricePaise: null, city: city || "Hyderabad" },
      { id: null, duration: "yearly", name: "Yearly", pricePaise: null, city: city || "Hyderabad" }
    ]);
  }
});

app.http("partnerApplications", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "v1/admin/partner-applications",
  handler: async () => {
    try {
      const result = await pool.query(
        `select p.id, g.name, g.city, p.status
         from partner_applications p join gyms g on g.id = p.gym_id
         order by p.submitted_at desc`
      );
      return json(200, result.rows);
    } catch { return json(503, { error: "Database unavailable" }); }
  }
});

app.http("activateGym", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "v1/admin/gyms/{gymId}/activate",
  handler: async (req) => {
    const gymId = req.params.gymId;
    try {
      const result = await pool.query(
        `update gyms set status='approved' where id=$1
         returning id, owner_id as "ownerId", name, city, area, status, facilities, rating`,
        [gymId]
      );
      if (!result.rows.length) return json(404, { error: "Gym not found" });
      await pool.query(
        `update partner_applications set status='approved' where gym_id=$1`,
        [gymId]
      );
      return json(200, result.rows[0]);
    } catch { return json(503, { error: "Database unavailable" }); }
  }
});

app.http("ownerDashboard", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "v1/gym-owner/dashboard",
  handler: async (req) => {
    const ownerId = req.query.get("ownerId");
    if (!ownerId) return json(400, { error: "ownerId is required" });
    try {
      const gymResult = await pool.query(
        `select g.id, g.owner_id as "ownerId", g.name, g.city, g.status,
                count(v.id) filter (where v.checked_in_at >= current_date) as "visitsToday",
                count(v.id) filter (where v.checked_in_at >= date_trunc('month', current_timestamp)) as "visitsMonth"
         from gyms g left join visits v on v.gym_id=g.id
         join users u on u.id=g.owner_id
         where u.entra_subject=$1
         group by g.id`,
        [ownerId]
      );
      if (!gymResult.rows.length) return json(404, { error: "Gym not found" });
      return json(200, gymResult.rows[0]);
    } catch { return json(503, { error: "Database unavailable" }); }
  }
});

app.http("paymentWebhook", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "v1/payments/webhook",
  handler: async (req) => {
    const event = await req.json() as { id?: string; providerReference?: string; status?: string };
    const eventId = (event as { id?: string }).id || "unknown";
    try {
      const result = await pool.query(
        `insert into payment_webhook_events (event_id, provider_reference, status)
         values ($1,$2,$3)
         on conflict (event_id) do nothing
         returning event_id`,
        [eventId, event.providerReference || null, event.status || "received"]
      );
      return json(200, { received: true, eventId, duplicate: result.rows.length === 0 });
    } catch {
      return json(503, { error: "Database unavailable" });
    }
  }
});

app.http("manualCheckIn", {
  methods: ["POST"],
  authLevel: "function",
  route: "v1/check-ins/manual",
  handler: async (req: HttpRequest, context: InvocationContext) => {
    const headers: Record<string, string | undefined> = {};
    req.headers.forEach((value, key) => { headers[key.toLowerCase()] = value; });
    const principal = principalFromHeaders(headers);
    if (!isRoleAllowed(principal, ["gym-owner", "admin"])) {
      return json(403, { error: "Gym owner or administrator role required" });
    }
    const body = await req.json() as {
      gym: Gym;
      subscription: Subscription;
      customerCity: "Hyderabad" | "Warangal";
    };
    if (principal.role === "gym-owner" && principal.gymIds && !principal.gymIds.includes(body.gym.id)) {
      return json(403, { error: "Owner cannot check customers into another gym" });
    }
    const decision = isGymAccessAllowed({
      gym: body.gym,
      subscription: body.subscription,
      customerCity: body.customerCity
    });
    if (!decision.allowed) return json(409, { error: decision.reason });
    try {
      const customerId = await pool.query(
        `insert into users (entra_subject, role, name)
         values ($1,'customer',$2)
         on conflict (entra_subject) do update set name=excluded.name
         returning id`,
        [body.subscription.customerId, "Local customer"]
      );
      const visit = await pool.query(
        `insert into visits (gym_id, customer_id, method)
         values ($1,$2,'manual')
         returning id, gym_id as "gymId", method, checked_in_at as "checkedInAt"`,
        [body.gym.id, customerId.rows[0].id]
      );
      context.log("Manual check-in accepted", body.gym.id);
      return json(201, visit.rows[0]);
    } catch {
      return json(503, { error: "Database unavailable" });
    }
  }
});
