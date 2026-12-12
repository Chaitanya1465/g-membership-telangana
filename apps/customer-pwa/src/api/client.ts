import type { Gym, Plan } from "@fitpass/shared";

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://localhost:7071";

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}/api${path}`);
  if (!response.ok) throw new Error(`API ${response.status}: ${path}`);
  return response.json() as Promise<T>;
}

export function searchGyms(city: "Hyderabad" | "Warangal" | "") {
  const query = city ? `?city=${encodeURIComponent(city)}` : "";
  return getJson<{ gyms: Gym[] }>(`/v1/search/gyms${query}`).then(result => result.gyms);
}

export function getPlans(city: "Hyderabad" | "Warangal" | "") {
  const query = city ? `?city=${encodeURIComponent(city)}` : "";
  return getJson<Plan[]>(`/v1/plans${query}`);
}
