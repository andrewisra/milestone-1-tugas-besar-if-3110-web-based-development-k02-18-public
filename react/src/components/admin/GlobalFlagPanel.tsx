import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { useToast } from '../../context/ToastControl';
import { LoadingSpinner } from '../common/LoadingSpinner';

export const GlobalFlagPanel: React.FC = () => {
    const { token } = useAdminAuth();
    const { triggerToast } = useToast();
    const [flags, setFlags] = useState([
        { name: 'checkout_enabled', is_enabled: true },
        { name: 'chat_enabled', is_enabled: true },
        { name: 'auction_enabled', is_enabled: true },
    ]);
    const [reason, setReason] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if(!token) return;
        fetch('/api/admin/flags/global', { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(json => {
                if (json.data && Array.isArray(json.data)) {
                    setFlags(prev => prev.map(def => {
                        const found = json.data.find((f: any) => f.feature_name === def.name);
                        return found ? { ...def, is_enabled: !!found.is_enabled } : def;
                    }));
                }
            })
            .finally(() => setIsLoading(false));
    }, [token]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (reason.length < 20) { triggerToast('error', 'Reason min 20 chars required'); return; }
        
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
            triggerToast('success', 'Global flags updated');
            setReason('');
        } catch(e) { triggerToast('error', 'Update failed'); }
        finally { setIsLoading(false); }
    };

    if(isLoading) return <LoadingSpinner />;

    return (
        <div className="bg-red-50 border border-red-200 p-6 rounded mb-8">
            <h2 className="text-xl font-bold text-red-700 mb-4">⚠️ Global Maintenance Mode</h2>
            <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                    {flags.map(f => (
                        <div key={f.name} className="bg-white p-3 border rounded flex justify-between">
                            <span className="text-sm font-bold uppercase">{f.name.replace('_', ' ')}</span>
                            <input type="checkbox" checked={f.is_enabled} onChange={() => setFlags(p => p.map(x => x.name === f.name ? {...x, is_enabled: !x.is_enabled} : x))} />
                        </div>
                    ))}
                </div>
                <textarea 
                    value={reason} onChange={e => setReason(e.target.value)} 
                    placeholder="Reason (Min 20 chars)" className="w-full p-2 border rounded" required minLength={20}
                />
                <button type="submit" disabled={reason.length < 20} className="bg-red-600 text-white px-4 py-2 rounded font-bold w-full disabled:opacity-50">
                    APPLY GLOBAL SETTINGS
                </button>
            </form>
        </div>
    );
};