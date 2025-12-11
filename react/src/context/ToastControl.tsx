// react/src/context/ToastControl.tsx
import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
    id: number;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    toasts: Toast[];
    triggerToast: (type: ToastType, message: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
    const context = useContext(ToastContext);
    if (context === undefined) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
}

interface ToastProviderProps {
    children: ReactNode;
}

const ToastContainer: React.FC<{ toasts: Toast[] }> = ({ toasts }) => {
    return (
        <div className="fixed top-4 right-4 z-[9999] space-y-2">
            {toasts.map((toast) => {
                let bgColor;
                switch (toast.type) {
                    case 'success':
                        bgColor = 'bg-green-500';
                        break;
                    case 'error':
                        bgColor = 'bg-red-600';
                        break;
                    default:
                        bgColor = 'bg-blue-500';
                }

                return (
                    <div 
                        key={toast.id} 
                        className={`text-white p-4 rounded-lg shadow-xl min-w-[250px] transition-all duration-300 ease-out transform`}
                        style={{backgroundColor: `var(${toast.type === 'success' ? '--primary-strong' : toast.type === 'error' ? 'red' : 'blue'})`}}
                    >
                        {toast.message}
                    </div>
                );
            })}
        </div>
    );
};

export function ToastProvider({ children }: ToastProviderProps) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const triggerToast = useCallback((type: ToastType, message: string) => {
        const id = Date.now();
        const newToast: Toast = { id, message, type };
        
        setToasts((prevToasts) => [...prevToasts, newToast]);

        setTimeout(() => {
            setToasts((prevToasts) => prevToasts.filter((t) => t.id !== id));
        }, 5000);
    }, []);

    return (
        <ToastContext.Provider value={{ toasts, triggerToast }}>
            {children}
            <ToastContainer toasts={toasts} /> 
        </ToastContext.Provider>
    );
}