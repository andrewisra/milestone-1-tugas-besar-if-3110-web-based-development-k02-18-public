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
    
    const [flags, setFlags] = useState<UserFlag[]>([
        { name: 'checkout_enabled', is_enabled: true },
        { name: 'chat_enabled', is_enabled: true },
        { name: 'auction_enabled', is_enabled: true },
    ]);

    const [initialFlags, setInitialFlags] = useState<UserFlag[]>([]);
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
                const mappedFlags = flags.map(defaultFlag => {
                    const found = json.data.find((f: any) => f.feature_name === defaultFlag.name);
                    const dbValue = found ? (found.is_enabled === 1 || found.is_enabled === true) : true;
                    return { name: defaultFlag.name, is_enabled: dbValue };
                });

                setFlags(mappedFlags);
                setInitialFlags(mappedFlags);
            } else {
                setInitialFlags(flags);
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
        
        if (!hasChanges || reason.trim().length < 10) {
            return; 
        }

        setIsLoading(true);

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
            setInitialFlags(flags);
        } catch (err: any) {
            triggerToast('error', err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleFlag = (name: string) => {
        setFlags(prev => prev.map(f => f.name === name ? { ...f, is_enabled: !f.is_enabled } : f));
    };

    const hasChanges = flags.some((flag, index) => {
        const initial = initialFlags[index];
        return initial && flag.is_enabled !== initial.is_enabled;
    });

    const isSaveDisabled = !hasChanges || reason.trim().length < 10 || isLoading;

    if (isLoading && initialFlags.length === 0) return <LoadingSpinner />;

    return (
        <form onSubmit={handleUpdate} className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
                <div>
                    <h3 className="text-lg font-bold text-gray-800">User Settings</h3>
                    <p className="text-sm text-gray-500">Manage access for <span className="font-semibold text-blue-600">{userName}</span></p>
                </div>
                <div className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-bold border border-gray-200">
                    ID: {userId}
                </div>
            </div>
            
            <div className="space-y-4">
                {flags.map((f) => (
                    <div 
                        key={f.name}
                        className={`flex justify-between items-center p-4 rounded-lg border-2 transition-all ${
                            f.is_enabled 
                                ? 'border-green-200 bg-green-50' 
                                : 'border-orange-200 bg-orange-50'
                        }`}
                    >
                        <div className="flex flex-col">
                            <span className={`text-sm font-bold uppercase tracking-wider ${f.is_enabled ? 'text-green-800' : 'text-orange-800'}`}>
                                {f.name.replace('_', ' ')}
                            </span>
                            <span className={`text-xs font-bold mt-1 ${f.is_enabled ? 'text-green-600' : 'text-orange-600'}`}>
                                {f.is_enabled ? '● ACTIVE' : '● DISABLED'}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => toggleFlag(f.name)}
                            className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                                f.is_enabled ? 'bg-green-500 focus:ring-green-300' : 'bg-gray-300 focus:ring-orange-300'
                            }`}
                        >
                            <span className="sr-only">Toggle {f.name}</span>
                            <span
                                className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-200 ease-in-out shadow-sm ${
                                    f.is_enabled ? 'translate-x-7' : 'translate-x-1'
                                }`}
                            />
                        </button>
                    </div>
                ))}
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-100">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                    Reason for Change <span className="text-orange-500">*</span>
                </label>
                <textarea 
                    value={reason} onChange={e => setReason(e.target.value)} 
                    className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow text-sm" 
                    placeholder="Describe why you are changing these settings (Min 10 chars)..."
                    rows={3}
                />
                {!hasChanges && reason.length >= 10 && (
                    <p className="text-xs text-orange-500 mt-2 font-medium">
                        * Please modify at least one feature status to save changes.
                    </p>
                )}
            </div>
            
            <button 
                type="submit" 
                disabled={isSaveDisabled} 
                className={`mt-4 w-full py-3 rounded-lg font-bold transition-all shadow-lg 
                    ${isSaveDisabled 
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none' 
                        : 'bg-gray-900 text-white hover:bg-black active:scale-[0.99] shadow-gray-200'
                    }`}
            >
                {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
        </form>
    );
};