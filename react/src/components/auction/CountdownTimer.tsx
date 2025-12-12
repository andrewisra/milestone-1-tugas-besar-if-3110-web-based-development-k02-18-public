import { useEffect, useMemo, useState } from 'react';

type AuctionStatus = 'scheduled' | 'active' | 'ended' | 'cancelled';

interface CountdownTimerProps {
  status: AuctionStatus;
  startTime: string;
  endTime: string | null;
}

interface Tone {
  bg: string;
  text: string;
}

const TONES: Record<AuctionStatus, Tone> = {
  scheduled: { bg: '#fef3c7', text: '#b45309' },
  active: { bg: '#fde68a', text: '#92400e' },
  ended: { bg: '#f1f5f9', text: '#475569' },
  cancelled: { bg: '#fee2e2', text: '#b91c1c' },
};

function formatDuration(ms: number) {
  if (ms <= 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = hours.toString().padStart(2, '0');
  const mm = minutes.toString().padStart(2, '0');
  const ss = seconds.toString().padStart(2, '0');

  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `${days}h ${hh}:${mm}:${ss}`;
  }
  return `${hh}:${mm}:${ss}`;
}

export default function CountdownTimer({ status, startTime, endTime }: CountdownTimerProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const { label, tone, displayTime } = useMemo(() => {
    const tone = TONES[status];

    if (status === 'cancelled') {
      return { label: 'Dibatalkan', displayTime: '-', tone };
    }
    if (status === 'ended') {
      return { label: 'Berakhir', displayTime: '-', tone };
    }

    const target =
      status === 'scheduled'
        ? new Date(startTime).getTime()
        : endTime
          ? new Date(endTime).getTime()
          : null;

    if (!target) {
      return { label: status === 'scheduled' ? 'Menunggu Jadwal' : 'Sedang berjalan', displayTime: '-', tone };
    }

    const diff = target - now;
    const timeLabel = status === 'scheduled' ? 'Mulai dalam' : 'Berakhir dalam';

    if (diff <= 0) {
      return { label: status === 'scheduled' ? 'Sedang Berlangsung' : 'Segera selesai', displayTime: '00:00:00', tone };
    }

    return { label: timeLabel, displayTime: formatDuration(diff), tone };
  }, [status, startTime, endTime, now]);

  return (
    <div
      className="badge"
      style={{
        background: tone.bg,
        color: tone.text,
        border: `1px solid ${tone.text}1a`,
      }}
    >
      <span>{label}</span>
      <strong style={{ letterSpacing: '0.02em' }}>{displayTime}</strong>
    </div>
  );
}
