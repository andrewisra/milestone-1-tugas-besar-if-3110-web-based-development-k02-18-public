// react/src/pages/admin/AdminDashboardPage.tsx
import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { useToast } from '../../context/ToastControl';

export function AdminDashboardPage() {
    const { admin, logout } = useAdminAuth();
    const { triggerToast } = useToast();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        triggerToast('info', 'Anda telah berhasil Logout.');
        navigate('/admin/login', { replace: true });
    };

    return (
        <div className="flex h-screen bg-soft">
            <header className="fixed top-0 left-0 right-0 h-16 bg-white shadow-lg flex items-center justify-between px-6 z-20">
                <h1 className="text-xl font-bold" style={{color: 'var(--primary-strong)'}}>Nimonspedia Admin Panel</h1>
                <div className="flex items-center space-x-4">
                    <span className="text-sm text-muted">Welcome, <span className="font-semibold text-text">{admin?.email || 'Admin'}</span>!</span>
                    <button onClick={handleLogout} className="text-sm text-red-500 hover:text-red-700 font-medium transition-colors duration-200">
                        Logout
                    </button>
                </div>
            </header>

            <nav className="w-56 bg-white shadow-xl fixed left-0 top-16 bottom-0 pt-8 space-y-2 z-10">
                <ul>
                    <li>
                        <NavLink to="users" end className={({ isActive }) => 
                            `block px-6 py-3 text-text transition-colors duration-200 ${isActive ? 'bg-primary-strong text-white font-bold' : 'hover:bg-gray-100'}`
                        }>
                            User Management
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="flags" className={({ isActive }) => 
                            `block px-6 py-3 text-text transition-colors duration-200 ${isActive ? 'bg-primary-strong text-white font-bold' : 'hover:bg-gray-100'}`
                        }>
                            Feature Flags
                        </NavLink>
                    </li>
                </ul>
            </nav>

            <main className="flex-1 p-8 pt-24 ml-56 overflow-y-auto"> 
                <Outlet /> 
            </main>
        </div>
    );
}