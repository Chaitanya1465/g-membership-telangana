import { describe, expect, it } from "vitest";
import { isGymAccessAllowed, isRoleAllowed, isSubscriptionActive, type Gym, type Subscription } from "./index";

const subscription: Subscription = {
  id: "sub-1",
  customerId: "customer-1",
  planId: "plan-1",
  status: "active",
  startsAt: "2026-01-01T00:00:00Z",
  endsAt: "2026-12-31T23:59:59Z",
  pricePaise: 299900
};

const gym: Gym = {
  id: "gym-1",
  ownerId: "owner-1",
  name: "Test Gym",
  city: "Hyderabad",
  area: "Banjara Hills",
  status: "approved",
  facilities: ["Weights"],
  rating: 4.5
};

describe("subscription authorization", () => {
  it("accepts an active subscription in its validity period", () => {
    expect(isSubscriptionActive(subscription, new Date("2026-06-01T12:00:00Z"))).toBe(true);
  });

  it("rejects expired or cancelled subscriptions", () => {
    expect(isSubscriptionActive(subscription, new Date("2027-01-01T00:00:00Z"))).toBe(false);
    expect(isSubscriptionActive({ ...subscription, status: "cancelled" }, new Date("2026-06-01T12:00:00Z"))).toBe(false);
  });

  it("requires an approved gym and matching launch city", () => {
    expect(isGymAccessAllowed({ subscription, gym, customerCity: "Hyderabad", now: new Date("2026-06-01T12:00:00Z") }).allowed).toBe(true);
    expect(isGymAccessAllowed({ subscription, gym: { ...gym, status: "pending" }, customerCity: "Hyderabad", now: new Date("2026-06-01T12:00:00Z") }).allowed).toBe(false);
    expect(isGymAccessAllowed({ subscription, gym: { ...gym, city: "Warangal" }, customerCity: "Hyderabad", now: new Date("2026-06-01T12:00:00Z") }).allowed).toBe(false);
  });
});

describe("check-in role authorization", () => {
  it("allows owners and admins only for protected operations", () => {
    expect(isRoleAllowed({ sub: "owner-1", role: "gym-owner" }, ["gym-owner", "admin"])).toBe(true);
    expect(isRoleAllowed({ sub: "customer-1", role: "customer" }, ["gym-owner", "admin"])).toBe(false);
  });
});
