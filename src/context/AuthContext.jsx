"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/api/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => {
        window.localStorage.removeItem("turfbook_token");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const data = await api("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    if (data.token) window.localStorage.setItem("turfbook_token", data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(name, email, password, role) {
    const data = await api("/api/auth/register", {
      method: "POST",
      body: { name, email, password, role },
    });
    if (data.token) window.localStorage.setItem("turfbook_token", data.token);
    setUser(data.user);
    return data.user;
  }

  async function googleLogin(credential, role) {
    const data = await api("/api/auth/google", {
      method: "POST",
      body: { credential, role },
    });
    if (data.token) window.localStorage.setItem("turfbook_token", data.token);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } finally {
      window.localStorage.removeItem("turfbook_token");
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, googleLogin, logout, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
