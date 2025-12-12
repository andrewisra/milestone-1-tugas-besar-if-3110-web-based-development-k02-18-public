import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { useToast } from '../../context/ToastControl';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface GlobalFlag {
    name: string;
    is_enabled: boolean; 
}

export const GlobalFlagPanel: React.FC = () => {
    const { token } = useAdminAuth();
    const { triggerToast } = useToast();
    
    const [flags, setFlags] = useState<GlobalFlag[]>([
        { name: 'checkout_enabled', is_enabled: true },
        { name: 'chat_enabled', is_enabled: true },
        { name: 'auction_enabled', is_enabled: true },
    ]);

    const [initialFlags, setInitialFlags] = useState<GlobalFlag[]>([]);
    const [reason, setReason] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if(!token) return;
        fetch('/api/admin/flags/global', { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(json => {
                if (json.data && Array.isArray(json.data)) {
                    const mappedFlags = flags.map(def => {
                        const found = json.data.find((f: any) => f.feature_name === def.name);
                        const dbValue = found ? (found.is_enabled === 1 || found.is_enabled === true) : true;
                        return { name: def.name, is_enabled: dbValue };
                    });
                    
                    setFlags(mappedFlags);
                    setInitialFlags(mappedFlags);
                } else {
                    setInitialFlags(flags);
                }
            })
            .finally(() => setIsLoading(false));
    }, [token]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!hasChanges || reason.length < 20) { 
            return; 
        }

        const isConfirmed = window.confirm(
            "⚠️ GLOBAL SYSTEM WARNING\n\nYou are about to modify GLOBAL availability settings. This will affect ALL users immediately.\n\nAre you sure?"
        );

        if (!isConfirmed) return;
        
        setIsLoading(true);
        const payload: Record<string, any> = {};
        flags.forEach(f => payload[f.name] = { is_enabled: f.is_enabled, reason });

        try {
            const res = await fetch('/api/admin/flags/global', {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if(!res.ok) throw new Error('Failed');
            
            triggerToast('success', 'Global flags updated successfully');
            setReason('');
            setInitialFlags(flags);
        } catch(e) { 
            triggerToast('error', 'Update failed'); 
        } finally { 
            setIsLoading(false); 
        }
    };

    const hasChanges = flags.some((flag, index) => {
        const initial = initialFlags[index];
        return initial && flag.is_enabled !== initial.is_enabled;
    });

    const isSaveDisabled = !hasChanges || reason.length < 20 || isLoading;

    if(isLoading && initialFlags.length === 0) return <LoadingSpinner />;

    return (
        // Header Netral agar tidak membingungkan
        <div className="bg-white border border-gray-200 p-8 rounded-xl shadow-sm mb-10">
            <div className="flex items-center gap-4 mb-8 border-b border-gray-200 pb-6">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-full text-2xl">🌍</div>
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-800">Global Feature Control</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Manage system-wide feature availability. <span className="font-bold text-orange-600">Proceed with caution.</span>
                    </p>
                </div>
            </div>

            <form onSubmit={handleSave} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {flags.map((f, index) => (
                        <div 
                            key={f.name} 
                            className={`p-5 rounded-xl border-2 flex flex-col justify-between items-start gap-4 transition-all duration-300 ${
                                f.is_enabled 
                                    ? 'bg-green-50 border-green-200 hover:border-green-300' 
                                    : 'bg-orange-50 border-orange-300 shadow-md scale-[1.02]'
                            }`}
                        >
                            <div className="w-full">
                                <span className={`block text-sm font-bold uppercase tracking-wider ${f.is_enabled ? 'text-green-800' : 'text-orange-800'}`}>
                                    {f.name.replace('_', ' ')}
                                </span>
                                <span className={`text-xs font-bold mt-1 inline-block px-2 py-0.5 rounded ${f.is_enabled ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-800'}`}>
                                    {f.is_enabled ? 'ACTIVE' : 'MAINTENANCE'}
                                </span>
                            </div>
                            
                            <div className="w-full flex justify-between items-center mt-2">
                                <span className="text-xs text-gray-400 font-medium">Status:</span>
                                <button
                                    type="button"
                                    onClick={() => setFlags(p => p.map(x => x.name === f.name ? {...x, is_enabled: !x.is_enabled} : x))}
                                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                                        f.is_enabled ? 'bg-green-500 focus:ring-green-300' : 'bg-gray-300 focus:ring-orange-300'
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out shadow-sm ${
                                            f.is_enabled ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                    />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                        Global Change Reason <span className="text-orange-500">*</span> <span className="text-xs font-normal text-gray-500">(Min 20 chars)</span>
                    </label>
                    <textarea 
                        value={reason} onChange={e => setReason(e.target.value)} 
                        placeholder="Please provide a detailed explanation for modifying global system availability..." 
                        className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white transition-shadow" 
                        required 
                        rows={3}
                    />
                    {!hasChanges && reason.length >= 20 && (
                        <p className="text-xs text-orange-500 mt-2 font-medium">
                            * Please modify at least one global feature to save changes.
                        </p>
                    )}
                </div>

                <div className="flex justify-end">
                    <button 
                        type="submit" 
                        disabled={isSaveDisabled} 
                        className={`px-8 py-3 rounded-xl font-bold shadow-xl transition-all active:scale-95 flex items-center gap-2
                            ${isSaveDisabled 
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none' 
                                : 'bg-gray-900 text-white hover:bg-black shadow-gray-200'
                            }`}
                    >
                        {isLoading ? 'Saving...' : 'APPLY GLOBAL SETTINGS'}
                    </button>
                </div>
            </form>
        </div>
    );
};