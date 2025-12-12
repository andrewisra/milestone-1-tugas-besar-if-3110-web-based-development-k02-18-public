import React from 'react';
import { Navigate, useRoutes } from 'react-router-dom';
import FeatureDisabledPage from '../pages/FeatureDisabledPage';

import AuctionListPage from '../pages/auctions/AuctionListPage';
import AuctionDetailPage from '../pages/auctions/AuctionDetailPage';

import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { UserListPage } from '../pages/admin/UserListPage';
import { FeatureFlagManagementPage } from '../pages/admin/FeatureFlagManagementPage';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import ChatPage from '../pages/chat/ChatPage';
import ChatListPage from '../pages/chat/ChatListPage';
import NotificationsPage from '../pages/NotificationsPage';

function NotFoundPage() {
  return (
    <div style={{ padding: 32, textAlign: 'center' }}>
      <h1 className="text-2xl font-bold mb-2">Halaman tidak ditemukan</h1>
      <p className="text-muted mb-4">Periksa kembali URL atau kembali ke beranda.</p>
      <div className="space-x-4">
        <a href="/auctions" className="text-primary-strong hover:underline">Ke Lelang</a>
        <span className="text-gray-300">|</span>
        <a href="/admin" className="text-primary-strong hover:underline">Ke Admin Panel</a>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  const routes = useRoutes([
    { 
        path: '/', 
        element: <Navigate to="/auctions" replace /> 
    },
    { 
        path: '/auctions', 
        element: <AuctionListPage /> 
    },
    { 
        path: '/auctions/:id', 
        element: <AuctionDetailPage /> 
    },
    { 
        path: '/feature-disabled', 
        element: <FeatureDisabledPage /> 
    },
    { 
        path: '/chat', 
        element: <ChatListPage /> 
    },
    { 
        path: '/chat/room', 
        element: <ChatPage /> 
    },
    {
        path: '/notifications',
        element: <NotificationsPage />
    },

    {
        path: '/admin/login',
        element: <AdminLoginPage />
    },
    {
        path: '/admin',
        element: (
            <ProtectedRoute>
                <AdminDashboardPage />
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: <Navigate to="users" replace />
            },
            {
                path: 'users',
                element: <UserListPage />
            },
            {
                path: 'flags',
                element: <FeatureFlagManagementPage />
            },
            {
                path: 'flags/:userId',
                element: <FeatureFlagManagementPage />
            }
        ]
    },
    
    { 
        path: '*', 
        element: <NotFoundPage /> 
    },
  ]);

  return routes;
}