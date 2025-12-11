// react/src/components/admin/FeatureFlagForm.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { useToast } from '../../context/ToastControl';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface UserFlag {
    name: string;
    is_active: boolean; 
    reason: string;
}

interface FeatureFlagFormProps {
    userId: number;
    userName: string; 
}

const USER_FLAG_API = (userId: number) => `/api/admin/users/${userId}/flags`;

export const FeatureFlagForm: React.FC<FeatureFlagFormProps> = ({ userId, userName }) => {
    const { token } = useAdminAuth();
    const { triggerToast } = useToast();
    
    const [flags, setFlags] = useState<UserFlag[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [reason, setReason] = useState('');

    const fetchFlags = useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        try {
            const response = await fetch(USER_FLAG_API(userId), {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `Failed to fetch flags for user ${userId}.`);
            }
            
            setFlags(data.flags || []);

        } catch (err: any) {
            triggerToast('error', `Error fetching user flags: ${err.message}`);
        } finally {
            setIsLoading(false);
        }
    }, [token, userId, triggerToast]);

    useEffect(() => {
        fetchFlags();
    }, [fetchFlags]);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token || reason.trim().length < 10) {
            triggerToast('error', 'Reason is required and must be at least 10 characters.');
            return;
        }
        setIsLoading(true);

        const flagsToUpdate = flags.map(f => ({
            name: f.name,
            is_active: f.is_active,
        }));
        
        try {
            const response = await fetch(USER_FLAG_API(userId), {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    flags: flagsToUpdate, 
                    reason: reason.trim() 
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to update user flags.');
            }

            triggerToast('success', `Feature flags for ${userName} successfully updated.`);
        } catch (err: any) {
            triggerToast('error', `Update failed: ${err.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggleFlag = (flagName: string) => {
        setFlags(flags.map(f => 
            f.name === flagName ? { ...f, is_active: !f.is_active } : f
        ));
    };


    if (isLoading) {
        return <LoadingSpinner />;
    }

    return (
        <form onSubmit={handleUpdate} className="bg-white p-6 rounded-xl shadow-lg space-y-6" style={{borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)'}}>
            <h3 className="text-xl font-semibold border-b pb-3 text-text">Edit Flags for {userName} (ID: {userId})</h3>
            
            <div className="space-y-3">
                {flags.map((flag) => (
                    <div key={flag.name} className="flex items-center justify-between p-2 border-b last:border-b-0">
                        <span className="text-text font-medium">{flag.name}</span>
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={flag.is_active}
                                onChange={() => handleToggleFlag(flag.name)}
                            />
                            <span className="slider round"></span>
                        </label>
                    </div>
                ))}
            </div>

            <div className="form-group space-y-1">
                <label htmlFor="reason" className="block text-sm font-medium text-muted">Reason for Change</label>
                <textarea
                    id="reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Enter reason for modifying feature flags (Min 10 chars)"
                    required
                    rows={3}
                    className="w-full p-3 border border-border rounded-lg focus:ring-primary focus:border-primary focus:outline-none"
                />
            </div>

            <button type="submit" disabled={isLoading || reason.length < 10} className="btn-primary w-full">
                {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
        </form>
    );
};