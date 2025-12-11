// react/src/hooks/useAdminAuth.ts
import { useContext } from 'react';
import AdminAuthContext from '../context/AdminAuthControl';

export function useAdminAuth() {
    const context = useContext(AdminAuthContext);

    if (context === undefined) {
        throw new Error(
            'useAdminAuth must be used within an AdminAuthControl Provider'
        );
    }

    return context;
}