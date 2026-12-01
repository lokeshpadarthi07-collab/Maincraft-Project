import { createContext, useState, useEffect, useCallback } from "react";
import { authService } from "../services/authService";
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from "../services/api";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(USER_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const persistSession = useCallback((authToken, userData) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, authToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    setToken(authToken);
    setUser(userData);
  }, []);

  // Verify stored JWT against /api/auth/me on startup
  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      if (!token) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const data = await authService.getMe();
        if (isMounted && data?.user) {
          setUser(data.user);
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
        }
      } catch {
        if (isMounted) {
          clearSession();
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    verifySession();

    const handleUnauthorized = () => {
      clearSession();
    };

    window.addEventListener("securenotes:unauthorized", handleUnauthorized);
    return () => {
      isMounted = false;
      window.removeEventListener("securenotes:unauthorized", handleUnauthorized);
    };
  }, [token, clearSession]);

  const register = async (formData) => {
    const data = await authService.register(formData);
    persistSession(data.token, data.user);
    return data;
  };

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    persistSession(data.token, data.user);
    return data;
  };

  const logout = () => {
    clearSession();
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === "admin",
        register,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
