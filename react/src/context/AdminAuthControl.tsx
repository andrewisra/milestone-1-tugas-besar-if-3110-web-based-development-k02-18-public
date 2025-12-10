import { createContext, useEffect, useState } from "react";

type AdminAuthContextType = {
  token: string | null;
  setToken: (token: string | null) => void;
  logout: () => void;
};

export const AdminAuthContext = createContext<AdminAuthContextType>({
  token: null,
  setToken: () => {},
  logout: () => {}
});

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("admin_token");
    if (saved) setTokenState(saved);
  }, []);

  function setToken(token: string | null) {
    if (token) {
      localStorage.setItem("admin_token", token);
    } else {
      localStorage.removeItem("admin_token");
    }
    setTokenState(token);
  }

  function logout() {
    setToken(null);
  }

  return (
    <AdminAuthContext.Provider value={{ token, setToken, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}
