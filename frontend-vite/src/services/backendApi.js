import { request, setAccessToken } from "./apiClient";

const getToken = (session) => session?.token || "";
const json = (session, method, body) => ({ token: getToken(session), method, body });
const foodRequest = ({ name, description, price, available }) => ({ name, description, price, available });

function decodeUser(accessToken) {
  const payload = accessToken.split(".")[1];
  if (!payload) throw new Error("The login response did not contain a valid access token.");
  const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  const claims = JSON.parse(window.atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")));
  if (!claims.sub || !claims.role) throw new Error("The access token is missing the expected email or role claims.");
  const name = claims.sub.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  return { id: claims.sub, name, email: claims.sub, role: claims.role };
}

export const cancellationReasons = [
  ["ORDERED_BY_MISTAKE", "I ordered by mistake"],
  ["DUPLICATE_ORDER", "I placed a duplicate order"],
  ["INCORRECT_DELIVERY_ADDRESS", "The delivery address is incorrect"],
  ["CHANGED_MY_MIND", "I changed my mind"],
  ["DELIVERY_TAKING_TOO_LONG", "Delivery is taking too long"],
  ["RESTAURANT_UNABLE_TO_PREPARE", "The restaurant can't prepare this order"],
  ["OTHER", "Other"],
];

export const backendApi = {
  auth: {
    async login(credentials) {
      const response = await request("/auth/login", { method: "POST", body: credentials });
      setAccessToken(response.accessToken);
      return { user: decodeUser(response.accessToken), accessToken: response.accessToken };
    },
    async register(details) {
      const response = await request("/auth/register", { method: "POST", body: details });
      return { user: response, accessToken: null };
    },
    refresh: async () => {
      const response = await request("/auth/refresh", { method: "POST" });
      setAccessToken(response.accessToken);
      return { user: decodeUser(response.accessToken), accessToken: response.accessToken };
    },
    logout: (session) => request("/auth/logout", { ...json(session, "POST") }),
  },
  foods: {
    list: (session) => request("/foods", { token: getToken(session) }),
    get: (id, session) => request(`/foods/${id}`, { token: getToken(session) }),
    create: (food, session) => request("/foods", { ...json(session, "POST", foodRequest(food)) }),
    update: (id, food, session) => request(`/foods/${id}`, { ...json(session, "PUT", foodRequest(food)) }),
    remove: (id, session) => request(`/foods/${id}`, { ...json(session, "DELETE") }),
    setAvailability: (id, available, session) => request(`/foods/${id}/availability?available=${available}`, { ...json(session, "PATCH") }),
  },
  orders: {
    create: (order, session) => request("/orders", { ...json(session, "POST", order) }),
    mine: (session) => request("/orders/my-orders", { token: getToken(session) }),
    getMine: (id, session) => request(`/orders/my-orders/${id}`, { token: getToken(session) }),
    list: (session) => request("/orders", { token: getToken(session) }),
    get: (id, session) => request(`/orders/${id}`, { token: getToken(session) }),
    updateStatus: (id, status, session) => request(`/orders/${id}/status`, { ...json(session, "PATCH", { status }) }),
  },
  cancellations: {
    create: (orderId, details, session) => request(`/cancellations/${orderId}`, { ...json(session, "POST", details) }),
    mine: (session) => request("/cancellations/my-requests", { token: getToken(session) }),
    list: (session) => request("/cancellations", { token: getToken(session) }),
    approve: (id, review, session) => request(`/cancellations/${id}/approve`, { ...json(session, "PUT", review) }),
    reject: (id, review, session) => request(`/cancellations/${id}/reject`, { ...json(session, "PUT", review) }),
  },
};
