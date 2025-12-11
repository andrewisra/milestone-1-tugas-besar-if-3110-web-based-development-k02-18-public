import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { UserListPage } from './pages/admin/UserListPage';
import { FeatureFlagManagementPage } from './pages/admin/FeatureFlagManagementPage';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

function App() {
    return (
        <Routes>
            <Route path="/admin/login" element={<AdminLoginPage />} />
            
            <Route 
                path="/admin" 
                element={
                    <ProtectedRoute>
                        <AdminDashboardPage />
                    </ProtectedRoute>
                }
            >
                <Route index element={<UserListPage />} /> 
                
                <Route path="users" element={<UserListPage />} />
                
                <Route path="flags" element={<FeatureFlagManagementPage />} />
                <Route path="flags/:userId" element={<FeatureFlagManagementPage />} />
            </Route>

            <Route path="/" element={<h1 className="p-8 text-2xl">Main App Homepage</h1>} /> 
            <Route path="*" element={<h1 className="p-8 text-2xl">404 Not Found</h1>} />
        </Routes>
    );
}

export default App;