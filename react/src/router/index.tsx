import { Navigate, useRoutes } from 'react-router-dom';
import AuctionListPage from '../pages/auctions/AuctionLIstPage';
import AuctionDetailPage from '../pages/auctions/AuctionDetailPage';
import FeatureDisabledPage from '../pages/FeatureDisabledPage';

function NotFound() {
  return (
    <div style={{ padding: 32, textAlign: 'center' }}>
      <h1 style={{ marginBottom: 8 }}>Halaman tidak ditemukan</h1>
      <p style={{ color: '#64748b' }}>Periksa kembali URL atau kembali ke daftar lelang.</p>
      <a href="/auctions" className="btn-primary" style={{ display: 'inline-block', marginTop: 16 }}>
        Ke Lelang
      </a>
    </div>
  );
}

export default function AppRoutes() {
  return useRoutes([
    { path: '/', element: <Navigate to="/auctions" replace /> },
    { path: '/auctions', element: <AuctionListPage /> },
    { path: '/auctions/:id', element: <AuctionDetailPage /> },
    { path: '/feature-disabled', element: <FeatureDisabledPage /> },
    { path: '*', element: <NotFound /> },
  ]);
}
