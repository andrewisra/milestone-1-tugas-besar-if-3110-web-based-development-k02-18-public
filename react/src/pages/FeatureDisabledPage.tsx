import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

function FeatureDisabledPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const reason = (location.state as any)?.reason as string | undefined;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
            <div className="bg-white p-8 rounded-xl shadow-lg max-w-md text-center border border-gray-200">
                <div className="text-6xl mb-4">⛔</div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">Fitur Dinonaktifkan</h1>
                <p className="text-gray-600 mb-6">
                    {reason ?? 'Mohon maaf, fitur ini sedang dinonaktifkan oleh administrator atau sedang dalam pemeliharaan.'}
                </p>
                <Link 
                    to="/" 
                    className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    Kembali ke Beranda
                </Link>
                <button
                    className="inline-block px-4 py-2 mt-4 text-sm text-blue-700 hover:underline"
                    onClick={() => navigate(-1)}
                >
                    Kembali
                </button>
            </div>
        </div>
    );
}

export default FeatureDisabledPage;
