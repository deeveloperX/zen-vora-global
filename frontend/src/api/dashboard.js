import { API_BASE_URL } from "./apiBase";

export async function getDashboardSummary() {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Your admin session has expired. Please sign in again.");
  }

  const response = await fetch(`${API_BASE_URL}/api/dashboard/summary`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const contentType = response.headers.get("content-type") || "";

  if (!response.ok) {
    if (contentType.includes("application/json")) {
      const data = await response.json();
      throw new Error(
        data.message || `Dashboard request failed (${response.status}).`,
      );
    }

    throw new Error(
      `Dashboard request failed (${response.status}) with a non-JSON response. Restart the backend to load the dashboard route.`,
    );
  }

  if (!contentType.includes("application/json")) {
    throw new Error("Dashboard API returned a non-JSON response.");
  }

  return response.json();
}
