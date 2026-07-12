import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../services/api";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "admin" | "student";
  must_change_password: boolean;
  is_active: boolean;
}

interface DecodedToken {
  sub?: string;
  role?: string;
  exp?: number;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const decodeToken = (tokenValue: string): DecodedToken | null => {
  try {
    const base64Url: string = tokenValue.split(".")[1];
    const base64: string = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload: string = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c: string): string => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const decoded: DecodedToken = JSON.parse(jsonPayload);
    return decoded;
  } catch {
    return null;
  }
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [loading, setLoading] = useState<boolean>(true);

  const logout = useCallback((): void => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    delete api.defaults.headers.common["Authorization"];
  }, []);

  const fetchCurrentUser = useCallback(async (tokenValue: string): Promise<void> => {
    try {
      api.defaults.headers.common["Authorization"] = `Bearer ${tokenValue}`;
      const response = await api.get<AuthUser>("/me");
      setUser(response.data);
    } catch {
      logout();
    }
  }, [logout]);

  const login = async (tokenValue: string): Promise<void> => {
    localStorage.setItem("token", tokenValue);
    setToken(tokenValue);
    await fetchCurrentUser(tokenValue);
  };

  useEffect(() => {
    const initializeAuth = async (): Promise<void> => {
      if (token) {
        const decoded: DecodedToken | null = decodeToken(token);
        if (decoded && decoded.exp && decoded.exp * 1000 > Date.now()) {
          await fetchCurrentUser(token);
        } else {
          logout();
        }
      }
      setLoading(false);
    };
    initializeAuth();
  }, [token, fetchCurrentUser, logout]);

  const refreshUser = useCallback(async (): Promise<void> => {
    if (token) {
      await fetchCurrentUser(token);
    }
  }, [token, fetchCurrentUser]);

  const value: AuthContextType = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
