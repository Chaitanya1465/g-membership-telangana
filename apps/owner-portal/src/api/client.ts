const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://localhost:7071";

export async function getOwnerDashboard(ownerId: string) {
  const response = await fetch(`${API_BASE}/api/v1/gym-owner/dashboard?ownerId=${encodeURIComponent(ownerId)}`);
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json();
}

export async function registerGym(input: { name: string; city: "Hyderabad" | "Warangal"; area: string; facilities: string[]; ownerId: string }) {
  const response = await fetch(`${API_BASE}/api/v1/gyms`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input)
  });
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json();
}
