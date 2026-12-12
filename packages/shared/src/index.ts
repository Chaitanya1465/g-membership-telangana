export type City = "Hyderabad" | "Warangal";
export type Duration = "monthly" | "quarterly" | "six-month" | "yearly";
export type UserRole = "customer" | "gym-owner" | "admin";
export type GymStatus = "pending" | "approved" | "suspended";
export type SubscriptionStatus = "pending" | "active" | "cancelled" | "expired";

export interface User {
  id: string;
  role: UserRole;
  name: string;
  phone?: string;
  email?: string;
}

export interface Gym {
  id: string;
  ownerId: string;
  name: string;
  city: City;
  area: string;
  status: GymStatus;
  facilities: string[];
  rating: number;
}

export interface Plan {
  id: string;
  duration: Duration;
  name: string;
  pricePaise: number;
  city: City;
}

export interface Subscription {
  id: string;
  customerId: string;
  planId: string;
  status: SubscriptionStatus;
  startsAt: string;
  endsAt: string;
  pricePaise: number;
}

export interface Visit {
  id: string;
  gymId: string;
  customerId: string;
  method: "qr" | "manual";
  checkedInAt: string;
}

export interface JwtPrincipal {
  sub: string;
  role: UserRole;
  gymIds?: string[];
}

export function isRoleAllowed(principal: JwtPrincipal, allowed: readonly UserRole[]): boolean {
  return allowed.includes(principal.role);
}

export function isSubscriptionActive(
  subscription: Subscription,
  now: Date = new Date()
): boolean {
  return subscription.status === "active"
    && new Date(subscription.startsAt).getTime() <= now.getTime()
    && new Date(subscription.endsAt).getTime() >= now.getTime();
}

export function isGymAccessAllowed(params: {
  subscription: Subscription;
  gym: Gym;
  customerCity: City;
  now?: Date;
}): { allowed: boolean; reason?: string } {
  const { subscription, gym, customerCity, now } = params;
  if (!isSubscriptionActive(subscription, now)) {
    return { allowed: false, reason: "Membership is not active" };
  }
  if (gym.status !== "approved") {
    return { allowed: false, reason: "Gym is not approved" };
  }
  if (gym.city !== customerCity) {
    return { allowed: false, reason: "Membership is not valid in this city" };
  }
  return { allowed: true };
}
