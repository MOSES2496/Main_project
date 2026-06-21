const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const opts = {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  };
  if (opts.body && typeof opts.body !== "string") opts.body = JSON.stringify(opts.body);

  const res = await fetch(url, opts);
  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  if (!res.ok) {
    const errBody = isJson ? await res.json().catch(() => ({})) : { message: await res.text().catch(() => res.statusText) };
    throw new Error(errBody.message || res.statusText || "Request failed");
  }

  return isJson ? res.json() : res.text();
}

export const health = () => request("/health");
export const register = (name, email, password) => request("/auth/register", { method: "POST", body: { name, email, password } });
export const login = (email, password) => request("/auth/login", { method: "POST", body: { email, password } });
export const getProducts = () => request("/products");

export default { health, register, login, getProducts };
