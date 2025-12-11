// react/src/components/admin/UserTable.tsx
import React from 'react';
import { Link } from 'react-router-dom';

interface User {
    user_id: number;
    name: string;
    email: string;
    role: string;
    balance: string; 
    created_at: string;
}

interface UserTableProps {
    users: User[];
}

export const UserTable: React.FC<UserTableProps> = ({ users }) => {

    if (users.length === 0) {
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
                            <td className="px-6 py-4 whitespace-nowrap text-sm">{user.role}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-text font-semibold">{`Rp ${parseFloat(user.balance).toLocaleString('id-ID')}`}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted">{new Date(user.created_at).toLocaleDateString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                {/* Link ke halaman edit Feature Flags per user */}
                                <Link to={`/admin/flags/${user.user_id}`} className="text-primary-strong hover:text-primary transition-colors duration-200">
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