// react/src/context/AdminAuthControl.tsx
import React, {
    createContext,
    useState,
    useEffect,
    ReactNode,
    useCallback,
} from 'react';

interface AdminData {
    user_id: number;
    email: string;
    role: "ADMIN";
}

interface AdminAuthContextType {
    token: string | null;
    admin: AdminData | null;
    isAuthenticated: boolean;
    login: (token: string, admin: Omit<AdminData, 'role'> & { role: "ADMIN" }) => void;
    logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(
    undefined
);

const TOKEN_KEY = 'adminToken';
const ADMIN_DATA_KEY = 'adminData';

interface AdminAuthControlProps {
    children: ReactNode;
}

export function AdminAuthControl({ children }: AdminAuthControlProps) {
    const [token, setToken] = useState<string | null>(null);
    const [admin, setAdmin] = useState<AdminData | null>(null);
    const isAuthenticated = !!token && admin?.role === 'ADMIN';
    
    useEffect(() => {
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const storedAdminData = localStorage.getItem(ADMIN_DATA_KEY);

        if (storedToken && storedAdminData) {
            try {
                const parsedAdmin = JSON.parse(storedAdminData) as AdminData;
                if (parsedAdmin.role === 'ADMIN') { // Double check role
                    setToken(storedToken);
                    setAdmin(parsedAdmin);
                } else {
                    // Jika token ada tapi role bukan ADMIN, hapus
                    localStorage.removeItem(TOKEN_KEY);
                    localStorage.removeItem(ADMIN_DATA_KEY);
                }
            } catch (error) {
                console.error("Failed to parse admin data from storage", error);
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(ADMIN_DATA_KEY);
            }
        }
    }, []);

    const login = useCallback(
        (newToken: string, newAdminData: Omit<AdminData, 'role'> & { role: "ADMIN" }) => {
            localStorage.setItem(TOKEN_KEY, newToken);
            localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(newAdminData));
            setToken(newToken);
            setAdmin(newAdminData);
        },
        []
    );

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(ADMIN_DATA_KEY);
        setToken(null);
        setAdmin(null);
    }, []);

    const contextValue = {
        token,
        admin,
        isAuthenticated,
        login,
        logout,
    };

    return (
        <AdminAuthContext.Provider value={contextValue}>
            {children}
        </AdminAuthContext.Provider>
    );
}

export default AdminAuthContext;