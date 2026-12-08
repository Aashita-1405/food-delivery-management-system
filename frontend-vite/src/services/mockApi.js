import {
  cancellationReasons,
  demoUsers,
  initialCancellations,
  initialFoods,
  initialOrders,
  LEGACY_PONGAL_IMAGE,
  PONGAL_IMAGE,
} from "../data/mockData";

const STORAGE_KEY = "crave-mock-state";
const STATE_VERSION = 2;

function readState() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const previous = JSON.parse(saved);
      if (previous.version === STATE_VERSION) {
        const pongal = previous.foods?.find((food) => food.id === 1);
        if (pongal?.image === LEGACY_PONGAL_IMAGE) {
          pongal.image = PONGAL_IMAGE;
          try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(previous));
          } catch (error) {
            console.error("Could not update the saved Pongal image.", error);
          }
        }
        return previous;
      }
      const migrated = {
        version: STATE_VERSION,
        foods: initialFoods,
        orders: initialOrders,
        cancellations: initialCancellations,
        users: Array.isArray(previous.users) ? previous.users : demoUsers,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch (error) {
    console.error("Could not read the demo data from local storage.", error);
  }
  return {
    version: STATE_VERSION,
    foods: initialFoods,
    orders: initialOrders,
    cancellations: initialCancellations,
    users: demoUsers,
  };
}

let state = readState();

function persist() {
  try {
    state.version = STATE_VERSION;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Could not save the demo data to local storage.", error);
  }
}

const clone = (value) => JSON.parse(JSON.stringify(value));
const wait = (value) => Promise.resolve(clone(value));
const userByEmail = (email) => state.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
const sessionUser = (session) => session?.user || session;

export const mockApi = {
  auth: {
    async login({ email, password }) {
      const user = userByEmail(email);
      if (!user || user.password !== password) throw new Error("Email or password is incorrect.");
      return { user: { id: user.id, name: user.name, email: user.email, role: user.role }, accessToken: "mock-access-token" };
    },
    async register({ name, email, password }) {
      if (userByEmail(email)) throw new Error("An account with that email already exists.");
      const user = { id: Date.now(), name, email, password, role: "CUSTOMER" };
      state.users.push(user);
      persist();
      return { user: { id: user.id, name, email, role: user.role }, accessToken: "mock-access-token" };
    },
    async logout() {
      return { message: "Logged out" };
    },
  },
  foods: {
    async list() { return wait(state.foods); },
    async get(id) {
      const food = state.foods.find((item) => item.id === Number(id));
      if (!food) throw new Error("That menu item could not be found.");
      return wait(food);
    },
    async create(food) {
      const created = { ...food, id: Date.now(), rating: 4.8, time: "15–20 min", tag: "New" };
      state.foods.unshift(created);
      persist();
      return wait(created);
    },
    async update(id, food) {
      const index = state.foods.findIndex((item) => item.id === Number(id));
      if (index < 0) throw new Error("That menu item could not be found.");
      state.foods[index] = { ...state.foods[index], ...food, id: Number(id) };
      persist();
      return wait(state.foods[index]);
    },
    async remove(id) {
      state.foods = state.foods.filter((food) => food.id !== Number(id));
      persist();
      return { message: "Menu item removed" };
    },
  },
  orders: {
    async create({ customerName, deliveryAddress, items }, session) {
      const user = sessionUser(session);
      const orderItems = items.map((item) => {
        const food = state.foods.find((entry) => entry.id === Number(item.foodId));
        if (!food || !food.available) throw new Error("One of the selected items is unavailable.");
        return { foodId: food.id, foodName: food.name, quantity: item.quantity, unitPrice: food.price, subtotal: food.price * item.quantity };
      });
      const totalAmount = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
      const order = {
        id: Math.max(1000, ...state.orders.map((entry) => Number(entry.id))) + 1,
        customerName,
        customerEmail: user.email,
        deliveryAddress,
        subtotal: totalAmount,
        discountPercentage: 0,
        discountAmount: 0,
        totalAmount,
        status: "RECEIVED",
        placedAt: new Date().toISOString(),
        items: orderItems,
      };
      state.orders.unshift(order);
      persist();
      return wait(order);
    },
    async mine(session) {
      const user = sessionUser(session);
      return wait(state.orders.filter((order) => order.customerEmail === user.email));
    },
    async getMine(id, session) {
      const user = sessionUser(session);
      const order = state.orders.find((entry) => entry.id === Number(id) && entry.customerEmail === user.email);
      if (!order) throw new Error("That order could not be found.");
      return wait(order);
    },
    async list() { return wait(state.orders); },
    async get(id) {
      const order = state.orders.find((entry) => entry.id === Number(id));
      if (!order) throw new Error("That order could not be found.");
      return wait(order);
    },
  },
  cancellations: {
    async create(orderId, { reason, explanation }, session) {
      const user = sessionUser(session);
      if (!cancellationReasons.some(([value]) => value === reason)) throw new Error("Choose a cancellation reason.");
      const order = state.orders.find((entry) => entry.id === Number(orderId) && entry.customerEmail === user.email);
      if (!order) throw new Error("That order could not be found.");
      const request = {
        id: Date.now(),
        orderId: order.id,
        customerName: order.customerName,
        customerEmail: user.email,
        orderAmount: order.totalAmount,
        orderStatus: order.status,
        reason,
        explanation,
        status: "PENDING",
        cancellationFee: 0,
        adminRemark: "",
        requestedAt: new Date().toISOString(),
        reviewedAt: null,
      };
      state.cancellations.unshift(request);
      persist();
      return wait(request);
    },
    async mine(session) {
      const user = sessionUser(session);
      return wait(state.cancellations.filter((request) => request.customerEmail === user.email));
    },
    async list() { return wait(state.cancellations.filter((request) => request.status === "PENDING")); },
    async approve(id, { feePercentage, adminRemark }) {
      return this.review(id, "APPROVED", { feePercentage, adminRemark });
    },
    async reject(id, { adminRemark }) {
      return this.review(id, "REJECTED", { adminRemark });
    },
    async review(id, status, { feePercentage = 0, adminRemark = "" }) {
      const request = state.cancellations.find((entry) => entry.id === Number(id));
      if (!request) throw new Error("That cancellation request could not be found.");
      request.status = status;
      request.adminRemark = adminRemark;
      request.cancellationFee = status === "APPROVED" ? request.orderAmount * feePercentage / 100 : 0;
      request.reviewedAt = new Date().toISOString();
      persist();
      return wait(request);
    },
  },
};
