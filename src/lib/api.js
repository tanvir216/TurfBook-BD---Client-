// Small fetch helper used by every page.
// credentials: "include" is the important part — it tells the browser to
// send our httpOnly JWT cookie with every request to the API server.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function api(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    // Non-JSON response (e.g. server down page) — handled by status below.
  }

  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export { API_URL };

// "18" -> "6:00 PM" for slot labels
export function formatHour(hour) {
  if (hour === 24) return "12:00 AM";
  const period = hour >= 12 ? "PM" : "AM";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display}:00 ${period}`;
}

export function formatBDT(amount) {
  return `৳${Number(amount || 0).toLocaleString("en-IN")}`;
}
