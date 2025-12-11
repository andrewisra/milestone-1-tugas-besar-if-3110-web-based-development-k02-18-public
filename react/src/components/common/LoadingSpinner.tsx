// react/src/components/common/LoadingSpinner.tsx
import React from 'react';

export const LoadingSpinner: React.FC = () => {
    return (
        <div className="flex justify-center items-center py-8">
            <div 
                className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-strong"
                style={{borderColor: 'var(--primary-strong)', borderBottomColor: 'transparent'}}
            ></div>
            <p className="ml-3 text-muted">Loading data...</p>
        </div>
    );
};