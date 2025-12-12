import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { useToast } from '../../context/ToastControl';
import { UserTable } from '../../components/admin/UserTable';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useDebounce } from '../../hooks/useDebounce'; // ⚠️ Import hook baru

export function UserListPage() {
    const { token } = useAdminAuth();
    const { triggerToast } = useToast();
    
    const [users, setUsers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    // ⚠️ FIX: Gunakan debounce value
    const debouncedSearch = useDebounce(search, 500); 

    const fetchUsers = useCallback(async (pageNum: number, searchQuery: string) => {
        if (!token) return;
        setIsLoading(true);
        try {
            const url = `/api/admin/users?page=${pageNum}&search=${searchQuery}`;
            const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            
            setUsers(data.data || []);
            // Asumsi backend kirim total page, kalau tidak ada default 1
            setTotalPages(data.totalPages || 10); 
        } catch (err: any) {
            triggerToast('error', err.message);
        } finally {
            setIsLoading(false);
        }
    }, [token, triggerToast]);

    // ⚠️ FIX: Trigger fetch saat debouncedSearch berubah, bukan saat ketik
    useEffect(() => {
        setPage(1); // Reset page saat search berubah
        fetchUsers(1, debouncedSearch);
    }, [debouncedSearch, fetchUsers]);

    // Handle pagination change
    useEffect(() => {
        fetchUsers(page, debouncedSearch);
    }, [page]); // Hapus debouncedSearch/fetchUsers dari sini agar tidak double call

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-4">User Management</h2>
            <input 
                type="text" placeholder="Search user..." value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full p-2 border rounded mb-4"
            />
            
            {isLoading ? <LoadingSpinner /> : <UserTable users={users.filter(u => u.role !== 'ADMIN')} />}
            
            <div className="mt-4 flex justify-center gap-4">
                <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="btn-primary">Prev</button>
                <span>Page {page}</span>
                <button onClick={() => setPage(p => p+1)} disabled={page >= totalPages} className="btn-primary">Next</button>
            </div>
        </div>
    );
}