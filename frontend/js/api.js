(() => {
  const apiOrigin =
    location.port === "5500" || location.port === "5173"
      ? `${location.protocol}//${location.hostname}:8000`
      : location.origin;
  const apiBase = `${apiOrigin}/api`;
  const tokenKey = "gawab.access_token";
  const userKey = "gawab.user";

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem(userKey) || "null");
    } catch {
      return null;
    }
  }

  async function request(path, options = {}) {
    const headers = new Headers(options.headers || {});
    const token = localStorage.getItem(tokenKey);
    if (token) headers.set("Authorization", `Bearer ${token}`);
    if (options.body && !(options.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
      options.body = JSON.stringify(options.body);
    }

    const response = await fetch(`${apiBase}${path}`, {
      ...options,
      headers,
    });
    if (response.status === 204) return null;

    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const message =
        typeof body?.detail === "string"
          ? body.detail
          : `Request failed (${response.status})`;
      throw new Error(message);
    }
    return body;
  }

  function saveSession(session) {
    localStorage.setItem(tokenKey, session.access_token);
    localStorage.setItem(userKey, JSON.stringify(session.user));
    return session.user;
  }

  window.GawabApi = {
    request,
    get: (path) => request(path),
    post: (path, body) => request(path, { method: "POST", body }),
    patch: (path, body) => request(path, { method: "PATCH", body }),
    delete: (path) => request(path, { method: "DELETE" }),
    login: async (email, password) =>
      saveSession(
        await request("/auth/login", {
          method: "POST",
          body: { email, password },
        }),
      ),
    register: async (user) =>
      saveSession(
        await request("/auth/register", {
          method: "POST",
          body: user,
        }),
      ),
    currentUser: getUser,
    restore: () => request("/auth/me"),
    logout: () => {
      localStorage.removeItem(tokenKey);
      localStorage.removeItem(userKey);
    },
    uploadPhoto: async (file) => {
      const form = new FormData();
      form.append("photo", file);
      return request("/uploads/donation-photo", {
        method: "POST",
        body: form,
      });
    },
    imageUrl: (path) => (path ? `${apiOrigin}${path}` : ""),
  };
})();
