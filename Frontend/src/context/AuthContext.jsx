import { createContext, useState, useEffect } from "react";
import {
  loginApi,
  registerApi,
  logoutApi,
  getProfileApi,
} from "../api/authApi";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check for an existing session

  // On app load: if a token exists, validate it against /auth/profile
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await getProfileApi();
        setUser(data.user);
      } catch (error) {
        // token invalid/expired — clear it
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const persistSession = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const login = async (credentials) => {
    const { data } = await loginApi(credentials);
    persistSession(data);
    return data.user;
  };

  const register = async (formValues) => {
    const { data } = await registerApi(formValues);
    persistSession(data);
    return data.user;
  };

  const logout = async () => {
    try {
      await logoutApi();
    } catch (error) {
      // even if the API call fails, clear local session
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};