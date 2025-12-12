import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { useToast } from '../../context/ToastControl';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface UserFlag {
    name: string;
    is_enabled: boolean; 
}

interface FeatureFlagFormProps {
    userId: number;
    userName: string; 
}

const USER_FLAG_API = (userId: number) => `/api/admin/users/${userId}/flags`;

export const FeatureFlagForm: React.FC<FeatureFlagFormProps> = ({ userId, userName }) => {
    const { token } = useAdminAuth();
    const { triggerToast } = useToast();
    
    // Default state
    const [flags, setFlags] = useState<UserFlag[]>([
        { name: 'checkout_enabled', is_enabled: true },
        { name: 'chat_enabled', is_enabled: true },
        { name: 'auction_enabled', is_enabled: true },
    ]);
    const [isLoading, setIsLoading] = useState(true);
    const [reason, setReason] = useState('');

    const fetchFlags = useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        try {
            const response = await fetch(USER_FLAG_API(userId), {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            const json = await response.json();
            
            if (json.data && Array.isArray(json.data)) {
                setFlags(prevFlags => prevFlags.map(defaultFlag => {
                    const found = json.data.find((f: any) => f.feature_name === defaultFlag.name);
                    // Convert 1/0 to boolean if needed
                    return found ? { name: defaultFlag.name, is_enabled: !!found.is_enabled } : defaultFlag;
                }));
            }
        } catch (err: any) {
            triggerToast('error', `Error: ${err.message}`);
        } finally {
            setIsLoading(false);
        }
    }, [token, userId, triggerToast]);

    useEffect(() => { fetchFlags(); }, [fetchFlags]);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (reason.trim().length < 10) {
            triggerToast('error', 'Reason min 10 characters required.');
            return;
        }
        setIsLoading(true);

        // ⚠️ FIX: Transform Array ke Object Payload sesuai Backend
        const payload: Record<string, any> = {};
        flags.forEach(f => {
            payload[f.name] = {
                is_enabled: f.is_enabled,
                reason: reason.trim()
            };
        });

        try {
            const response = await fetch(USER_FLAG_API(userId), {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) throw new Error('Failed update');
            triggerToast('success', `Flags updated for ${userName}`);
            setReason('');
        } catch (err: any) {
            triggerToast('error', err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleFlag = (name: string) => {
        setFlags(prev => prev.map(f => f.name === name ? { ...f, is_enabled: !f.is_enabled } : f));
    };

    if (isLoading) return <LoadingSpinner />;

    return (
        <form onSubmit={handleUpdate} className="bg-white p-6 rounded shadow space-y-4">
            <h3 className="font-bold border-b pb-2">User Flags: {userName}</h3>
            {flags.map(f => (
                <div key={f.name} className="flex justify-between items-center border-b p-2">
                    <span className="uppercase text-sm font-medium">{f.name.replace('_', ' ')}</span>
                    <input type="checkbox" checked={f.is_enabled} onChange={() => toggleFlag(f.name)} className="w-5 h-5" />
                </div>
            ))}
            <div>
                <label className="text-sm font-bold">Reason (Min 10 chars)</label>
                <textarea 
                    value={reason} onChange={e => setReason(e.target.value)} 
                    className="w-full border p-2 rounded" required minLength={10} 
                />
            </div>
            <button type="submit" disabled={isLoading || reason.length < 10} className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:bg-gray-400">
                Save Changes
            </button>
        </form>
    );
};