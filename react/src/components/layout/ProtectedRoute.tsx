import React, { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminAuth } from '../../hooks/useAdminAuth';

interface ProtectedRouteProps {
    children: ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    const { isAuthenticated, admin } = useAdminAuth(); 

    if (!isAuthenticated || admin?.role !== 'ADMIN') {
        return <Navigate to="/admin/login" replace />;
    }

    return <>{children}</>;
};