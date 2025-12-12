import React from 'react';
import { Link } from 'react-router-dom';

interface User {
    user_id: number;
    name: string;
    email: string;
    role: string;
    balance: number | string;
    created_at: string;
}

interface UserTableProps {
    users: User[];
}

export const UserTable: React.FC<UserTableProps> = ({ users }) => {

    const formatRupiah = (balance: number | string) => {
        const num = Number(balance) || 0;
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(num);
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Invalid Date'; 
        return date.toLocaleDateString('id-ID', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
    };

    if (!users || users.length === 0) {
        return <p className="mt-4 text-muted">No users found matching your criteria.</p>;
    }

    return (
        <div className="overflow-x-auto bg-white rounded-xl shadow-lg mt-6" 
             style={{borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)'}}>
            <table className="min-w-full divide-y divide-border">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">Balance</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">Registered At</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-muted uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-border">
                    {users.map((user) => (
                        <tr key={user.user_id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text">{user.user_id}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-text">{user.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-text">{user.email}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'SELLER' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                                    {user.role}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-text font-semibold">
                                {formatRupiah(user.balance)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted">
                                {formatDate(user.created_at)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <Link to={`/admin/flags/${user.user_id}`} className="text-blue-600 hover:text-blue-900 transition-colors duration-200">
                                    Edit Flags
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};