// react/src/pages/admin/AdminLoginPage.tsx
import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { useToast } from '../../context/ToastControl';

const ADMIN_DASHBOARD_PATH = '/admin';
const ADMIN_LOGIN_API = '/api/admin/login'; 

export function AdminLoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const { isAuthenticated, login } = useAdminAuth();
    const { triggerToast } = useToast();
    const navigate = useNavigate();

    if (isAuthenticated) {
        return <Navigate to={ADMIN_DASHBOARD_PATH} replace />;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await fetch(ADMIN_LOGIN_API, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                const message = data.message || 'Login failed due to server error.';
                triggerToast('error', message); 
                return;
            }

            const { token, admin } = data; 
            
            login(token, { ...admin, role: "ADMIN" }); 
            
            triggerToast('success', `Welcome, Admin!`); 
            
            navigate(ADMIN_DASHBOARD_PATH, { replace: true });

        } catch (err: any) {
            console.error(err);
            triggerToast('error', 'Network error. Check server connection.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-soft">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md"
                 style={{borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)'}}>
                <h2 className="text-3xl font-bold mb-8 text-center" style={{color: 'var(--primary-strong)'}}>Admin Login</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-muted mb-1">Email</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={isLoading}
                            className="w-full p-3 border border-border rounded-lg focus:ring-primary focus:border-primary focus:outline-none"
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-muted mb-1">Password</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            disabled={isLoading}
                            className="w-full p-3 border border-border rounded-lg focus:ring-primary focus:border-primary focus:outline-none"
                        />
                    </div>
                    <button type="submit" disabled={isLoading} className="btn-primary w-full text-lg">
                        {isLoading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
            </div>
        </div>
    );
}