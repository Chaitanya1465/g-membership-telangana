const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://localhost:7071";

export async function getPartnerApplications() {
  const response = await fetch(`${API_BASE}/api/v1/admin/partner-applications`);
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json();
}

export async function activateGym(gymId: string) {
  const response = await fetch(`${API_BASE}/api/v1/admin/gyms/${encodeURIComponent(gymId)}/activate`, { method: "POST" });
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json();
}
