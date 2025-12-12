import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import { AdminAuthControl } from './context/AdminAuthControl';
import { ToastProvider } from './context/ToastControl';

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