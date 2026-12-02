import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { loginUser, logoutUser, registerUser } from "../api/authApi";
import { setUnauthorizedHandler } from "../api/client";
import { getMyProfile } from "../api/userApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionNotice, setSessionNotice] = useState("");

  const refreshSession = useCallback(async (signal) => {
    try {
      const data = await getMyProfile(signal);
      setUser(data?.user || null);
      return data?.user || null;
    } catch (err) {
      if (err?.name === "AbortError") return null;
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setSessionNotice("Your session expired or is no longer authorized. Please sign in again.");
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    refreshSession(controller.signal);
    return () => controller.abort();
  }, [refreshSession]);

  const login = useCallback(
    async (credentials) => {
      setSessionNotice("");
      await loginUser(credentials);
      const profile = await refreshSession();
      if (!profile) {
        throw new Error("Signed in, but could not load your session profile. Please try again.");
      }
      return profile;
    },
    [refreshSession],
  );

  const register = useCallback(async (payload) => {
    return registerUser(payload);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setSessionNotice("");
    }
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user?.userId),
    isAdmin: user?.role === "admin",
    sessionNotice,
    clearSessionNotice: () => setSessionNotice(""),
    login,
    register,
    logout,
    refreshSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
