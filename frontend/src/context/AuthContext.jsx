import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("college_rag_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("college_rag_token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        try {
          const res = await api.get("/auth/me");
          setUser(res.data.user);
          localStorage.setItem("college_rag_user", JSON.stringify(res.data.user));
        } catch (err) {
          console.warn("Session expired or invalid token");
          logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    const { user: userData, token: jwtToken } = res.data;
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem("college_rag_token", jwtToken);
    localStorage.setItem("college_rag_user", JSON.stringify(userData));
    return userData;
  };

  const register = async (name, email, password, role = "student") => {
    const res = await api.post("/auth/register", { name, email, password, role });
    const { user: userData, token: jwtToken } = res.data;
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem("college_rag_token", jwtToken);
    localStorage.setItem("college_rag_user", JSON.stringify(userData));
    return userData;
  };

  const loginDemo = async (role = "student") => {
    if (role === "admin") {
      return login("admin@college.edu", "adminpassword123");
    }
    return login("student@college.edu", "studentpassword123");
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("college_rag_token");
    localStorage.removeItem("college_rag_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        loginDemo,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === "admin",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
