export const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Uploaded images come back as "/uploads/..." and need the API host in front.
export const img = (u) => (u && u.startsWith("/") ? API + u : u);

export async function api(path, { method = "GET", body, form, token } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { headers["Content-Type"] = "application/json"; payload = JSON.stringify(body); }
  let res;
  try { res = await fetch(API + path, { method, headers, body: payload }); }
  catch { throw new Error("Can't reach the server. Check your connection and try again."); }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data.detail;
    throw Object.assign(new Error(Array.isArray(d) ? "Please check the highlighted fields." : d || "Something went wrong."), { status: res.status });
  }
  return data;
}
