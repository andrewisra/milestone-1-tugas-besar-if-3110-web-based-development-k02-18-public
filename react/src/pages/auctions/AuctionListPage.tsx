import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDebounce } from '../../hooks/useDebounce';
import { fetchAuctions, AuctionListItem } from '../../services/nodeApi';
import AuctionCard from '../../components/auction/AuctionCard';
import PageContainer from '../../components/layout/PageContainer';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { getAuctionSocket } from '../../services/websocketClient';

type Tab = 'active' | 'scheduled';

export default function AuctionListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { page: pageParam } = useParams<{ page?: string }>();

  const [tab, setTab] = useState<Tab>('active');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const page = useMemo(() => {
    const parsed = Number(pageParam);
    if (!pageParam || Number.isNaN(parsed) || parsed < 1 || !Number.isInteger(parsed)) {
      return 1;
    }
    return parsed;
  }, [pageParam]);
  const pageSize = 12;

  const [data, setData] = useState<AuctionListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    // Canonicalize invalid page params back to the first page path
    if (!pageParam) return;
    const parsed = Number(pageParam);
    if (Number.isNaN(parsed) || parsed < 1 || !Number.isInteger(parsed)) {
      navigate('/auctions', { replace: true });
    }
  }, [navigate, pageParam]);

  const navigateToPage = (nextPage: number) => {
    const targetPath = nextPage <= 1 ? '/auctions' : `/auctions/page/${nextPage}`;
    if (targetPath !== location.pathname) {
      navigate(targetPath);
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchAuctions({
          status: tab,
          search: debouncedSearch,
          page,
          pageSize,
        });

        if (!cancelled) {
          setData(res.data);
          setTotal(res.total);
        }
      } catch (err: any) {
        console.error(err);
        if (err.code === 'AUCTION_DISABLED') {
          navigate('/feature-disabled', { replace: true, state: { reason: err.reason } });
          return;
        }
        if (!cancelled) setError('Gagal memuat lelang');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [tab, debouncedSearch, page, pageSize, refreshTick, navigate]);

  useEffect(() => {
    const socket = getAuctionSocket();
    const triggerRefresh = () => setRefreshTick((x) => x + 1);

    socket.on('auction_started', triggerRefresh);
    socket.on('auction_ended', triggerRefresh);

    return () => {
      socket.off('auction_started', triggerRefresh);
      socket.off('auction_ended', triggerRefresh);
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <PageContainer>
      <div style={{ marginBottom: 12 }}>
        <a
          href="/"
          className="btn-outline"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            textDecoration: 'none',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span>Kembali ke Home</span>
        </a>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className={tab === 'active' ? 'btn-primary' : 'btn-outline'}
            onClick={() => {
              setTab('active');
              navigateToPage(1);
            }}
          >
            Lelang Aktif
          </button>
          <button
            className={tab === 'scheduled' ? 'btn-primary' : 'btn-outline'}
            onClick={() => {
              setTab('scheduled');
              navigateToPage(1);
            }}
          >
            Lelang Akan Datang
          </button>
        </div>

        <input
          style={{
            border: '1px solid var(--border)',
            padding: '10px 12px',
            borderRadius: 10,
            minWidth: 220,
            flex: '1 1 260px',
          }}
          placeholder="Cari toko / produk..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            navigateToPage(1);
          }}
        />
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
          <LoadingSpinner />
        </div>
      ) : data.length === 0 ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ color: '#6b7280' }}>Belum ada lelang.</p>
          {error && <p style={{ color: '#dc2626', marginTop: 8 }}>{error}</p>}
        </div>
      ) : (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 320px))',
              justifyContent: 'center',
              gap: 16,
            }}
          >
            {data.map((auction) => (
              <AuctionCard key={auction.auction_id} auction={auction} />
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 12,
              marginTop: 24,
            }}
          >
            <button
              disabled={page <= 1}
              onClick={() => navigateToPage(page - 1)}
              className="btn-outline"
            >
              &lt; Prev
            </button>
            <span style={{ fontWeight: 600 }}>
              Page {page} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => navigateToPage(page + 1)}
              className="btn-outline"
            >
              Next &gt;
            </button>
          </div>
        </>
      )}
    </PageContainer>
  );
}
