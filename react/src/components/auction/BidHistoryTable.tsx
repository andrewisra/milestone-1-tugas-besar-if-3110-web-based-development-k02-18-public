import { Bid } from '../../services/nodeApi';

interface BidHistoryTableProps {
  bids: Bid[];
  currentUserId?: number;
}

const formatCurrency = (value: number) =>
  value.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

const formatTime = (value: string) =>
  new Date(value).toLocaleString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
  });

export default function BidHistoryTable({ bids, currentUserId }: BidHistoryTableProps) {
  if (!bids || bids.length === 0) {
    return <p style={{ color: '#6b7280', fontSize: 14 }}>Belum ada bid. Jadilah yang pertama!</p>;
  }

  return (
    <div className="card" style={{ padding: 12 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          padding: '10px 12px',
          fontWeight: 700,
          fontSize: 14,
          color: '#475569',
        }}
      >
        <span>Bidder</span>
        <span>Nominal</span>
        <span>Waktu</span>
      </div>
      <div>
        {bids.map((bid) => {
          const isSelf = currentUserId != null && bid.bidder_id === currentUserId;
          return (
          <div
            key={bid.bid_id}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              alignItems: 'center',
              padding: '12px',
              borderTop: '1px solid #e5e7eb',
              background: isSelf ? '#ecfeff' : 'transparent',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                aria-hidden
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: '#e0f2fe',
                  color: '#0369a1',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 700,
                }}
              >
                {bid.bidder_name.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>{isSelf ? 'Anda' : bid.bidder_name}</div>
                <div style={{ color: '#94a3b8', fontSize: 12 }}>#{bid.bidder_id}</div>
              </div>
            </div>
            <div style={{ fontWeight: 700, color: '#0f172a' }}>{formatCurrency(bid.bid_amount)}</div>
            <div style={{ color: '#475569' }}>{formatTime(bid.bid_time)}</div>
          </div>
        );
        })}
      </div>
    </div>
  );
}
