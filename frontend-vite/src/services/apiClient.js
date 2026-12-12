const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";
let accessToken = "";

export function setAccessToken(token = "") {
  accessToken = token;
}

async function parseError(response) {
  const contentType = response.headers.get("content-type") || "";
  try {
    if (contentType.includes("application/json")) {
      const body = await response.json();
      if (typeof body === "string") return body;
      if (body.error) return body.error;
      const messages = Object.values(body).filter((value) => typeof value === "string");
      if (messages.length) return messages.join(" ");
    }
    return (await response.text()) || `Request failed (${response.status}).`;
  } catch {
    return `Request failed (${response.status}).`;
  }
}

let refreshPromise = null;

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    }).then(async (response) => {
      if (!response.ok) throw new Error(await parseError(response));
      const body = await response.json();
      if (!body.accessToken) throw new Error("The refresh response did not contain an access token.");
      setAccessToken(body.accessToken);
      return body.accessToken;
    }).finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function request(path, { method = "GET", body, token, headers = {} } = {}) {
  const publicOrAuthPath = path.startsWith("/auth/");
  let retried = false;

  while (true) {
    const effectiveToken = accessToken || token;
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: "include",
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(effectiveToken ? { Authorization: `Bearer ${effectiveToken}` } : {}),
        ...headers,
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });

    if (response.ok) {
      if (response.status === 204) return null;
      const contentType = response.headers.get("content-type") || "";
      return contentType.includes("application/json") ? response.json() : response.text();
    }

    if (response.status === 401 && !retried && !publicOrAuthPath && effectiveToken) {
      retried = true;
      try {
        await refreshAccessToken();
        continue;
      } catch (refreshError) {
        throw refreshError;
      }
    }

    throw new Error(await parseError(response));
  }
}
