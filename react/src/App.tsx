import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { UserListPage } from './pages/admin/UserListPage';
import { FeatureFlagManagementPage } from './pages/admin/FeatureFlagManagementPage';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import AuctionListPage from './pages/auctions/AuctionListPage';
import AuctionDetailPage from './pages/auctions/AuctionDetailPage';

import FeatureDisabledPage from './pages/FeatureDisabledPage';
import ChatPage from './pages/chat/ChatPage';
import NotificationsPage from './pages/NotificationsPage';

const AuctionPlaceholder = () => <div className="p-10 text-center"><h1>Auction Page (React)</h1></div>;

function App() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/admin/login" replace />} />

            <Route path="/admin/login" element={<AdminLoginPage />} />
            
            <Route path="/admin" element={
                <ProtectedRoute>
                    <AdminDashboardPage />
                </ProtectedRoute>
            }>
                <Route index element={<Navigate to="users" replace />} />
                <Route path="users" element={<UserListPage />} />
                <Route path="flags" element={<FeatureFlagManagementPage />} />
                <Route path="flags/:userId" element={<FeatureFlagManagementPage />} />
            </Route>

            <Route path="/auctions" element={<AuctionListPage />} /> 
            <Route path="/auctions/page/:page" element={<AuctionListPage />} />
            <Route path="/auctions/:id" element={<AuctionDetailPage />} />
            <Route path="/auctions/*" element={<AuctionPlaceholder />} />

            <Route path="/chat" element={<ChatPage />} />
            <Route path="/chat/*" element={<ChatPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />

            <Route path="/feature-disabled" element={<FeatureDisabledPage />} />
            
            <Route path="*" element={
                <div className="p-10 text-center">
                    <h1 className="text-xl">404 Not Found (React)</h1>
                    <a href="/" className="text-blue-500 underline">Kembali ke Home PHP</a>
                </div>
            } />
        </Routes>
    );
}

export default App;
