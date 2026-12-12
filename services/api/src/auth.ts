import type { JwtPrincipal, UserRole } from "@fitpass/shared";

/** Local skeleton: replace claims extraction with Entra JWT validation middleware. */
export function principalFromHeaders(headers: Record<string, string | undefined>): JwtPrincipal {
  const role = (headers["x-fitpass-role"] || "customer") as UserRole;
  return {
    sub: headers["x-fitpass-user"] || "local-user",
    role,
    gymIds: headers["x-fitpass-gym-ids"]?.split(",").filter(Boolean)
  };
}
