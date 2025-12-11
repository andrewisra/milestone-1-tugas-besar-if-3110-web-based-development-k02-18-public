// react/src/pages/admin/UserListPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { useToast } from '../../context/ToastControl';
import { UserTable } from '../../components/admin/UserTable';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

interface User {
    user_id: number;
    name: string;
    email: string;
    role: string; 
    balance: string;
    created_at: string;
}

const USERS_API = '/api/admin/users';

export function UserListPage() {
    const { token } = useAdminAuth();
    const { triggerToast } = useToast();
    
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1); 

    const fetchUsers = useCallback(async (pageNum: number, searchQuery: string) => {
        if (!token) return;

        setIsLoading(true);
        setError(null);
        
        try {
            const url = `${USERS_API}?page=${pageNum}&search=${searchQuery}`;
            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`, 
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                     triggerToast('error', 'Authentication failed. Please log in again.');
                }
                throw new Error(data.message || 'Failed to fetch user list.');
            }

            setUsers(data.data || []);
            setTotalPages(data.totalPages || 1); 

        } catch (err: any) {
            console.error(err);
            setError(err.message);
            triggerToast('error', err.message);
        } finally {
            setIsLoading(false);
        }
    }, [token, triggerToast]);

    useEffect(() => {
        fetchUsers(page, search);
    }, [fetchUsers, page, search]);
    
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
        setPage(1);
    };

    if (isLoading && users.length === 0) {
        return <LoadingSpinner />;
    }

    if (error) {
        return <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">Error: {error}</div>;
    }
    
    const nonAdminUsers = users.filter(u => u.role !== 'ADMIN');


    return (
        <div className="user-list-page">
            <h2 className="text-2xl font-bold mb-4">User Management</h2>
            <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={handleSearchChange}
                className="w-full p-3 border border-border rounded-lg focus:ring-primary focus:border-primary focus:outline-none mb-6"
            />
            
            <UserTable users={nonAdminUsers} />
            
            {/* Pagination Controls */}
            <div className="flex justify-center items-center space-x-4 mt-6">
                <button 
                    onClick={() => setPage(p => Math.max(1, p - 1))} 
                    disabled={page === 1}
                    className="btn-primary"
                >
                    Previous
                </button>
                <span className="text-sm text-muted">Page {page} of {totalPages}</span>
                <button 
                    onClick={() => setPage(p => p + 1)} 
                    disabled={page >= totalPages} 
                    className="btn-primary"
                >
                    Next
                </button>
            </div>
        </div>
    );
}