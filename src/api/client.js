export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => (onUnauthorized = fn);

async function request(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body && { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    // a 401 from login means wrong password, not an expired session
    if (res.status === 401 && path !== "/auth/login") onUnauthorized();
    throw new ApiError(data?.message || "The server is not responding. Is the backend running?", res.status);
  }
  return data;
}

export const api = {
  me: () => request("/auth/me"),
  login: (body) => request("/auth/login", { method: "POST", body }),
  register: (body) => request("/auth/register", { method: "POST", body }),
  logout: () => request("/auth/logout", { method: "POST" }),
  accounts: () => request("/account"),
  createAccount: () => request("/account", { method: "POST" }),
  balance: (id) => request(`/account/balance/${id}`),
  directory: () => request("/account/directory"),
  history: () => request("/transactions"),
  pay: (body) => request("/transactions", { method: "POST", body }),
};
