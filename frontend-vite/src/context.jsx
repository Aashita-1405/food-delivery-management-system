import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "./services/api";
import { setAccessToken } from "./services/apiClient";

const AuthContext = createContext(null);
const CartContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem("crave-user") || "null");
    } catch (error) {
      console.error("Could not read the saved session.", error);
      return null;
    }
  });
  const [token, setToken] = useState(() => window.localStorage.getItem("crave-access-token") || "");
  const [authLoading, setAuthLoading] = useState(Boolean(token));

  useEffect(() => {
    setAccessToken(token);
  }, [token]);

  useEffect(() => {
    if (!token) {
      setAuthLoading(false);
      return;
    }
    let active = true;
    api.auth.refresh().then((result) => {
      if (!active) return;
      setUser(result.user);
      setToken(result.accessToken);
    }).catch(() => {
      if (!active) return;
      setUser(null);
      setToken("");
    }).finally(() => {
      if (active) setAuthLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (user) window.localStorage.setItem("crave-user", JSON.stringify(user));
    else window.localStorage.removeItem("crave-user");
    if (token) window.localStorage.setItem("crave-access-token", token);
    else window.localStorage.removeItem("crave-access-token");
  }, [user, token]);

  async function login(credentials) {
    const result = await api.auth.login(credentials);
    setUser(result.user);
    setToken(result.accessToken);
    return result.user;
  }

  async function register(details) {
    const result = await api.auth.register(details);
    if (result.accessToken) {
      setUser(result.user);
      setToken(result.accessToken);
    }
    return result;
  }

  async function logout() {
    try {
      await api.auth.logout({ user, token });
    } finally {
      setAccessToken("");
      setUser(null);
      setToken("");
    }
  }

  const value = useMemo(() => ({ user, token, authLoading, session: { user, token }, login, register, logout }), [user, token, authLoading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const savedItems = JSON.parse(window.localStorage.getItem("crave-cart-v2") || "[]");
      if (!Array.isArray(savedItems)) return [];
      return savedItems.filter((item) => !String(item?.name || "").toLowerCase().includes("samosa"));
    } catch (error) {
      console.error("Could not read the saved cart.", error);
      return [];
    }
  });

  useEffect(() => window.localStorage.setItem("crave-cart-v2", JSON.stringify(items)), [items]);

  function addItem(food, quantity = 1) {
    if (String(food?.name || "").toLowerCase().includes("samosa")) return;
    setItems((current) => {
      const existing = current.find((item) => item.id === food.id);
      return existing
        ? current.map((item) => item.id === food.id ? { ...item, quantity: item.quantity + quantity } : item)
        : [...current, { ...food, quantity }];
    });
  }

  function changeQuantity(id, quantity) {
    setItems((current) => quantity < 1
      ? current.filter((item) => item.id !== id)
      : current.map((item) => item.id === id ? { ...item, quantity } : item));
  }

  function clearCart() {
    setItems([]);
  }

  const value = useMemo(() => ({
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    addItem,
    changeQuantity,
    clearCart,
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
export const useCart = () => useContext(CartContext);
