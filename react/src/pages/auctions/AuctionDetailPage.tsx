import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AuctionDetail,
  Bid,
  fetchAuctionDetail,
  stopAuction,
  cancelAuction,
  fetchBidHistory,
} from '../../services/nodeApi';
import { getAuctionSocket } from '../../services/websocketClient';
import CountdownTimer from '../../components/auction/CountdownTimer';
import BidHistoryTable from '../../components/auction/BidHistoryTable';
import PageContainer from '../../components/layout/PageContainer';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

interface RouteParams {
  id: string;
}

export default function AuctionDetailPage() {
  const { id } = useParams<RouteParams>();
  const navigate = useNavigate();
  const auctionId = Number(id);

  const [auction, setAuction] = useState<AuctionDetail | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [totalBids, setTotalBids] = useState(0);
  const [totalBidders, setTotalBidders] = useState(0);
  const [hasMoreBids, setHasMoreBids] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState<number | ''>('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [sessionUser, setSessionUser] = useState<{
    role: string;
    balance: number;
    user_id: number;
  } | null>(null);

  // initial fetch
  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetchAuctionDetail(auctionId);
        if (!cancelled) {
          setAuction(res.auction);
          setBids(res.bids);
          setTotalBids(res.total_bids ?? res.bids.length);
          setTotalBidders(res.total_bidders ?? 0);
          setHasMoreBids((res.total_bids ?? res.bids.length) > res.bids.length);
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
  }, [auctionId, navigate]);

  // fetch session info (role) to decide seller controls
  useEffect(() => {
    let cancelled = false;
    async function fetchSession() {
      try {
        const res = await fetch('/api/session/validate', { credentials: 'include' });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data.user) {
          setSessionUser({
            role: data.user.role,
            balance: data.user.balance,
            user_id: data.user.user_id,
          });
        }
      } catch (err) {
        console.warn('session fetch failed', err);
      }
    }
    fetchSession();
    return () => {
      cancelled = true;
    };
  }, []);

  // WebSocket join room
  useEffect(() => {
    const socket = getAuctionSocket();

    socket.emit('join_auction', { auctionId });

    socket.on('auction_state', (payload: { auction: AuctionDetail; bids: Bid[] }) => {
      setAuction(payload.auction);
      setBids(payload.bids);
      setTotalBids(payload.bids.length);
      setHasMoreBids((prev) => prev || payload.bids.length < totalBids);
      setPlacing(false);
    });

    socket.on('bid_placed', (payload: { auction: AuctionDetail; bid: Bid }) => {
      setAuction(payload.auction);
      setBids((prev) => [payload.bid, ...prev]);
      setTotalBids((prev) => prev + 1);
      setPlacing(false);
    });

    socket.on('auction_ended', (payload: { auction: AuctionDetail }) => {
      setAuction(payload.auction);
      setPlacing(false);
      setError('Lelang telah berakhir.');
    });

    socket.on('bid_error', (payload: { message: string }) => {
      setPlacing(false);
      setError(payload.message ?? 'Bid gagal');
    });

    return () => {
      socket.emit('leave_auction', { auctionId });
      socket.off('auction_state');
      socket.off('bid_placed');
      socket.off('auction_ended');
      socket.off('bid_error');
    };
  }, [auctionId, totalBids]);

  // Periodic resync to correct drift (server is source of truth)
  useEffect(() => {
    const id = window.setInterval(async () => {
      try {
        const res = await fetchAuctionDetail(auctionId);
        setAuction(res.auction);
        setTotalBids(res.total_bids ?? res.bids.length);
        setTotalBidders(res.total_bidders ?? totalBidders);
      } catch (err) {
        console.warn('resync auction detail failed', err);
      }
    }, 30000);
    return () => window.clearInterval(id);
  }, [auctionId, totalBidders]);

  const loadMoreBids = async () => {
    if (loadingMore || !hasMoreBids) return;
    try {
      setLoadingMore(true);
      const res = await fetchBidHistory(auctionId, bids.length, 10);
      setBids((prev) => [...prev, ...res.data]);
      setHasMoreBids(res.hasMore);
      setTotalBids(res.total);
      setTotalBidders(res.totalBidders);
    } catch (err: any) {
      setError(err.message ?? 'Gagal memuat riwayat bid');
    } finally {
      setLoadingMore(false);
    }
  };

  const handlePlaceBid = () => {
    if (!auction || bidAmount === '') return;
    if (auction.status !== 'active') {
      setError('Lelang belum aktif');
      return;
    }
    const minBid = auction.current_price + auction.min_increment;
    if (bidAmount < minBid) {
      setError(`Bid minimal ${minBid.toLocaleString()}`);
      return;
    }
    const balance = sessionUser?.balance ?? 0;
    if (balance < bidAmount) {
      setError('Saldo tidak cukup');
      return;
    }

    setPlacing(true);
    setError(null);

    const socket = getAuctionSocket();

    socket.emit('place_bid', { auctionId, amount: bidAmount });

    // Fail-safe to clear loading if no response events
    setTimeout(() => setPlacing(false), 4000);
    setBidAmount('');
  };

  const handleStop = async () => {
    if (!auction) return;
    if (!window.confirm('Hentikan lelang sekarang?')) return;
    try {
      setActionLoading(true);
      const res = await stopAuction(auction.auction_id);
      setAuction(res.auction);
    } catch (err: any) {
      setError(err.message ?? 'Gagal menghentikan lelang');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!auction) return;
    if (!window.confirm('Batalkan lelang ini?')) return;
    try {
      setActionLoading(true);
      await cancelAuction(auction.auction_id);
      setAuction({ ...auction, status: 'cancelled', end_time: new Date().toISOString() });
    } catch (err: any) {
      setError(err.message ?? 'Gagal membatalkan lelang');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/auctions');
    }
  };

  if (loading || !auction) {
    return (
      <PageContainer>
        <button
          className="btn-outline"
          onClick={handleBack}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 12px', marginBottom: 14 }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span>Kembali</span>
        </button>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
          <LoadingSpinner />
        </div>
      </PageContainer>
    );
  }

  const minBid = auction.current_price + auction.min_increment;
  const userRole = sessionUser?.role ? String(sessionUser.role).toUpperCase() : undefined;
  const isSeller = userRole === 'SELLER';
  const isBuyer = userRole === 'BUYER';
  const canCancel = isSeller && (auction.status === 'scheduled' || (auction.status === 'active' && bids.length === 0));
  const canStop = isSeller && auction.status === 'active';
  const isActive = auction.status === 'active';
  const bidDisabled =
    placing ||
    !isActive ||
    !isBuyer ||
    bidAmount === '' ||
    bidAmount < minBid ||
    (sessionUser && bidAmount > sessionUser.balance);

  return (
    <PageContainer>
      <button
        className="btn-outline"
        onClick={handleBack}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 12px', marginBottom: 14 }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        <span>Kembali</span>
      </button>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 20,
        }}
      >
        {/* Product Info */}
        <div className="card" style={{ padding: 16 }}>
          <img
            src={auction.product_image}
            alt={auction.product_name}
            style={{
              width: '100%',
              borderRadius: 14,
              objectFit: 'cover',
              maxHeight: 380,
            }}
          />
          <h1 style={{ fontSize: 24, fontWeight: 800, marginTop: 12 }}>{auction.product_name}</h1>
          <p style={{ color: '#6b7280', marginTop: 6 }}>
            Toko:{' '}
            <a href={`/store/${auction.store_id}`} style={{ color: '#b45309', fontWeight: 700 }}>
              {auction.store_name}
            </a>
          </p>
          <div
            style={{ marginTop: 12, color: '#1f2937', lineHeight: 1.5 }}
            dangerouslySetInnerHTML={{ __html: auction.product_description }}
          />
        </div>

        {/* Auction Info + Bid Form */}
        <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ borderBottom: '1px solid #e5e7eb', paddingBottom: 10 }}>
            <h2 style={{ fontWeight: 700, marginBottom: 4 }}>Informasi Lelang</h2>
            <p>Harga awal: Rp {auction.starting_price.toLocaleString()}</p>
            <p>Bid tertinggi: Rp {auction.current_price.toLocaleString()}</p>
            <p>Min increment: Rp {auction.min_increment.toLocaleString()}</p>
            <p>Jumlah dilelang: {auction.quantity}</p>
            <p>Mulai: {new Date(auction.start_time).toLocaleString()}</p>
            <p>Berakhir: {auction.end_time ? new Date(auction.end_time).toLocaleString() : '-'}</p>

            <div style={{ marginTop: 10, display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ fontWeight: 700 }}>Countdown:</span>
              <CountdownTimer
                status={auction.status}
                startTime={auction.start_time}
                endTime={auction.end_time}
              />
            </div>
            <div style={{ marginTop: 8, fontSize: 14, color: '#475569' }}>
              <div>Total bidder unik: {totalBidders}</div>
              <div>Total bid: {totalBids}</div>
            </div>
          </div>

          {isSeller && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {canCancel && (
                <button
                  className="btn-outline"
                  onClick={handleCancel}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Memproses...' : 'Batalkan Lelang'}
                </button>
              )}
              {canStop && (
                <button
                  className="btn-primary"
                  onClick={handleStop}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Memproses...' : 'Hentikan Lelang'}
                </button>
              )}
            </div>
          )}

          {/* Bid form untuk buyer; seller bisa disembunyikan pakai role di AuthContext */}
          <div>
            <h2 style={{ fontWeight: 700, marginBottom: 6 }}>Pasang Bid</h2>
            <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 8 }}>
              Minimal bid: Rp {minBid.toLocaleString()}
            </p>
            <p style={{ color: '#6b7280', fontSize: 13, marginBottom: 6 }}>
              Saldo kamu: Rp {(sessionUser?.balance ?? 0).toLocaleString()}
            </p>
            {!isBuyer && (
              <p style={{ color: '#dc2626', fontSize: 13, marginBottom: 8 }}>
                Hanya buyer yang dapat melakukan bid.
              </p>
            )}

            <input
              type="number"
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: 10,
                padding: '10px 12px',
                width: '100%',
                marginBottom: 10,
              }}
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value === '' ? '' : Number(e.target.value))}
              min={minBid}
              disabled={placing || !isActive || !isBuyer}
            />
            <button
              className="btn-primary"
              style={{ width: '100%' }}
              disabled={bidDisabled}
              onClick={handlePlaceBid}
            >
              {isActive ? (placing ? 'Mengirim...' : 'Place Bid') : 'Lelang tidak aktif'}
            </button>
            {error && <p style={{ color: '#dc2626', fontSize: 14, marginTop: 8 }}>{error}</p>}
          </div>

          <div>
            <h2 style={{ fontWeight: 700, marginBottom: 6 }}>Riwayat Bid</h2>
            <BidHistoryTable bids={bids} currentUserId={sessionUser?.user_id} />
            {hasMoreBids && (
              <button
                className="btn-outline"
                style={{ marginTop: 10 }}
                disabled={loadingMore}
                onClick={loadMoreBids}
              >
                {loadingMore ? 'Memuat...' : 'Muat Lebih'}
              </button>
            )}
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
