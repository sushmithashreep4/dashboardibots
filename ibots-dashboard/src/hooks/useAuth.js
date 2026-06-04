// useAuth.js placeholder

import { useState } from "react";

/**
 * useAuth — replace the mock logic below with your real API calls.
 *
 * Usage:
 *   const { login, loading, error } = useAuth();
 *   await login({ identifier: "user@ibots.ai", password: "••••", mode: "email" });
 */
export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error,   setError  ] = useState(null);

  const login = async ({ identifier, password, mode }) => {
    setLoading(true);
    setError(null);
    try {
      // ── swap this block with your actual auth endpoint ──
      await new Promise((res) => setTimeout(res, 1200)); // mock delay
      const fakeToken = btoa(`${mode}:${identifier}`);
      localStorage.setItem("ibots_token", fakeToken);
      return { success: true };
    } catch (err) {
      setError(err.message ?? "Login failed");
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("ibots_token");
  };

  const isAuthenticated = () =>
    Boolean(localStorage.getItem("ibots_token"));

  return { login, logout, isAuthenticated, loading, error };
}