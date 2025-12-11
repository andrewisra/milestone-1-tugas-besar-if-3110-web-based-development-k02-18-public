// react/src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import './index.css';
import { AdminAuthControl } from './context/AdminAuthControl.tsx';
import { ToastProvider } from './context/ToastControl.tsx'; 

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <BrowserRouter>
            <ToastProvider> 
                <AdminAuthControl>
                    <App />
                </AdminAuthControl>
            </ToastProvider>
        </BrowserRouter>
    </React.StrictMode>
);