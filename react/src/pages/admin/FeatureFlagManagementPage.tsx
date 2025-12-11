// react/src/pages/admin/FeatureFlagManagementPage.tsx
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { GlobalFlagPanel } from '../../components/admin/GlobalFlagPanel'; 
import { FeatureFlagForm } from '../../components/admin/FeatureFlagForm'; 

export function FeatureFlagManagementPage() {
    const { userId } = useParams<{ userId: string }>();

    const targetUserId = userId ? parseInt(userId, 10) : null;
    
    const userNamePlaceholder = targetUserId ? `User ID ${targetUserId}` : 'N/A';
    
    if (userId && isNaN(targetUserId!)) {
        return (
            <div className="p-8">
                <h2 className="text-2xl font-bold mb-4">Invalid User ID</h2>
                <Link to="/admin/users" className="text-primary-strong hover:underline">Back to User List</Link>
            </div>
        ); 
    }
    
    return (
        <div className="feature-flag-management-page space-y-8">
            <h2 className="text-2xl font-bold">Feature Flag Management</h2>
            
            {targetUserId ? (
                 <p className="text-lg text-muted">Viewing Flags for: <span className="font-semibold text-text">{userNamePlaceholder}</span></p>
            ) : (
                <p className="text-lg text-muted">Viewing Flags for: <span className="font-semibold text-text">Global Application</span></p>
            )}

            {targetUserId ? (
                <FeatureFlagForm 
                    userId={targetUserId} 
                    userName={userNamePlaceholder} 
                />
            ) : (
                <GlobalFlagPanel />
            )}
            
            <p className="note text-sm text-muted italic">Note: Changes made here directly affect the functionality of features like Auction and Chat for the targeted user/global scope.</p>
            
            {targetUserId && (
                <Link to="/admin/users" className="btn-primary inline-block mt-4">
                    Back to User List
                </Link>
            )}
        </div>
    );
}