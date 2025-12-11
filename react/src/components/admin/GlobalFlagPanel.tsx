// react/src/components/admin/GlobalFlagPanel.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { useToast } from '../../context/ToastControl';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface GlobalFlag {
    name: string;
    value: boolean;
}

const GLOBAL_FLAG_API = '/api/admin/flags/global';

export const GlobalFlagPanel: React.FC = () => {
    const { token } = useAdminAuth();
    const { triggerToast } = useToast();
    const [flags, setFlags] = useState<GlobalFlag[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchFlags = useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        try {
            const response = await fetch(GLOBAL_FLAG_API, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch global flags.');
            }
            
            setFlags(data.flags || []);
        } catch (err: any) {
            triggerToast('error', `Error fetching flags: ${err.message}`);
        } finally {
            setIsLoading(false);
        }
    }, [token, triggerToast]);

    useEffect(() => {
        fetchFlags();
    }, [fetchFlags]);

    const handleToggle = async (flagName: string, currentValue: boolean) => {
        if (!token) return;
        
        setFlags(flags.map(f => 
            f.name === flagName ? { ...f, value: !currentValue } : f
        ));

        try {
            const response = await fetch(GLOBAL_FLAG_API, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name: flagName, value: !currentValue }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to update flag.');
            }

            triggerToast('success', `Flag '${flagName}' successfully updated.`);
        } catch (err: any) {
            setFlags(flags.map(f => 
                f.name === flagName ? { ...f, value: currentValue } : f
            ));
            triggerToast('error', `Update failed for ${flagName}: ${err.message}`);
        }
    };

    if (isLoading) {
        return <LoadingSpinner />;
    }

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg space-y-4" style={{borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)'}}>
            <h3 className="text-xl font-semibold border-b pb-3 mb-4 text-text">Global Feature Flags</h3>
            {flags.map((flag) => (
                <div key={flag.name} className="flex items-center justify-between p-3 border-b last:border-b-0">
                    <span className="text-text font-medium">{flag.name}</span>
                    <label className="switch">
                        <input
                            type="checkbox"
                            checked={flag.value}
                            onChange={() => handleToggle(flag.name, flag.value)}
                        />
                        <span className="slider round"></span>
                    </label>
                </div>
            ))}
        </div>
    );
};