import React from 'react';
import { Link } from 'react-router-dom';

export function FeatureDisabledPage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
            <div className="bg-white p-8 rounded-xl shadow-lg max-w-md text-center border border-gray-200">
                <div className="text-6xl mb-4">⛔</div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">Fitur Dinonaktifkan</h1>
                <p className="text-gray-600 mb-6">
                    Mohon maaf, fitur ini sedang dinonaktifkan oleh administrator atau sedang dalam pemeliharaan.
                </p>
                <Link 
                    to="/" 
                    className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    Kembali ke Beranda
                </Link>
            </div>
        </div>
    );
}