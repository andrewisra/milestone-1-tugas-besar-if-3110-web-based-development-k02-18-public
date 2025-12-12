import { CSSProperties, useMemo } from 'react';
import { Link } from 'react-router-dom';
import CountdownTimer from './CountdownTimer';
import { AuctionListItem } from '../../services/nodeApi';

interface AuctionCardProps {
  auction: AuctionListItem;
}

const formatCurrency = (value: number) =>
  value.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

const badgeTone: Record<AuctionListItem['status'], CSSProperties> = {
  scheduled: { background: '#f8fafc', color: '#ea580c', border: '1px solid #fed7aa' },
  active: { background: '#fef3c7', color: '#b45309', border: '1px solid #fcd34d' },
  ended: { background: '#e2e8f0', color: '#475569', border: '1px solid #cbd5e1' },
  cancelled: { background: '#fee2e2', color: '#b91c1c', border: '1px solid #fecdd3' },
};

export default function AuctionCard({ auction }: AuctionCardProps) {
  const statusLabel = useMemo(() => {
    switch (auction.status) {
      case 'scheduled':
        return 'Dijadwalkan';
      case 'active':
        return 'Sedang Berlangsung';
      case 'ended':
        return 'Berakhir';
      case 'cancelled':
        return 'Dibatalkan';
      default:
        return auction.status;
    }
  }, [auction.status]);

  const imageStyle: CSSProperties = {
    backgroundImage: `url(${auction.product_image})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    borderRadius: '14px',
    height: 180,
    position: 'relative',
    overflow: 'hidden',
  };

  return (
    <div
      className="card auction-card"
      style={{
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100%',
      }}
    >
      <div style={{ padding: 12 }}>
        <div style={imageStyle}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.4) 100%)',
            }}
          />
          <div
            className="badge"
            style={{
              position: 'absolute',
              top: 10,
              left: 10,
              ...badgeTone[auction.status],
              fontWeight: 700,
            }}
          >
            {statusLabel}
          </div>
        </div>
      </div>

      <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{auction.product_name}</h3>
          <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Toko {auction.store_name}</div>
        </div>

        <div
          style={{
            padding: 12,
            border: '1px solid #e5e7eb',
            borderRadius: 12,
            background: '#f8fafc',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
          }}
        >
          <div>
            <div style={{ color: '#94a3b8', fontSize: 12 }}>Harga awal</div>
            <div style={{ fontWeight: 700 }}>{formatCurrency(auction.starting_price)}</div>
          </div>
          <div>
            <div style={{ color: '#94a3b8', fontSize: 12 }}>Bid tertinggi</div>
            <div style={{ fontWeight: 800, color: '#b45309' }}>{formatCurrency(auction.current_price)}</div>
          </div>
          <div>
            <div style={{ color: '#94a3b8', fontSize: 12 }}>Min increment</div>
            <div style={{ fontWeight: 600 }}>{formatCurrency(auction.min_increment)}</div>
          </div>
          <div>
            <div style={{ color: '#94a3b8', fontSize: 12 }}>Jumlah barang</div>
            <div style={{ fontWeight: 600 }}>{auction.quantity} unit</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <CountdownTimer
            status={auction.status}
            startTime={auction.start_time}
            endTime={auction.end_time}
          />
          <div style={{ textAlign: 'right', color: '#475569', fontSize: 13 }}>
            <div style={{ fontWeight: 700, color: '#0f172a' }}>{auction.bidders_count} bidder</div>
            <div>Peminat aktif</div>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 16px 16px' }}>
        <Link
          to={`/auctions/${auction.auction_id}`}
          className="btn-primary"
          style={{ width: '100%', display: 'inline-flex', justifyContent: 'center' }}
        >
          Lihat Detail
        </Link>
      </div>
    </div>
  );
}
