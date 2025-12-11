// react/src/components/layout/ProtectedRoute.tsx
import React, { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminAuth } from '../../hooks/useAdminAuth';

interface ProtectedRouteProps {
    children: ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    // 📢 PERBAIKAN PATH: Mengasumsikan ProtectedRoute ada di components/layout/
    const { isAuthenticated, admin } = useAdminAuth(); 

    // Cek otentikasi dan role harus ADMIN
    if (!isAuthenticated || admin?.role !== 'ADMIN') {
        // Redirect ke halaman login
        return <Navigate to="/admin/login" replace />;
    }

    return <>{children}</>;
};