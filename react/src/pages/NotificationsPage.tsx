// react/src/pages/NotificationsPage.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { subscribePush } from '../services/pushClient';

interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  data: {
    url?: string;
    order_id?: number;
    sender_name?: string;
    auction_id?: number;
  } | null;
  is_read: boolean;
  created_at: string;
}

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications', { credentials: 'include' });
      if (res.status === 401) {
        navigate('/feature-disabled', { state: { reason: 'Anda belum login.' }, replace: true });
        return;
      }
      const data = await res.json();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const handleSubscribePush = async () => {
    try {
      await subscribePush();
      setPushSubscribed(true);
      alert('Push notifications berhasil diaktifkan!');
    } catch (err: any) {
      alert('Gagal mengaktifkan push: ' + err.message);
    }
  };

  const markAsRead = async (id?: number) => {
    try {
      await fetch('/api/notifications/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(id ? { notification_id: id } : {}),
      });
      if (id) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
      } else {
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const handleNotificationClick = (notif: Notification) => {
    if (!notif.is_read) {
      markAsRead(notif.id);
    }
    if (notif.data?.url) {
      if (notif.data.url.startsWith('/')) {
        navigate(notif.data.url);
      } else {
        window.location.href = notif.data.url;
      }
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'order_approved': return '✅';
      case 'order_rejected': return '❌';
      case 'order_delivered': return '🚚';
      case 'new_order': return '🛒';
      case 'chat_message': return '💬';
      case 'auction_bid': return '💸';
      case 'auction_won': return '🏆';
      case 'auction_ended': return '🔔';
      default: return '📢';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Baru saja';
    if (minutes < 60) return `${minutes} menit lalu`;
    if (hours < 24) return `${hours} jam lalu`;
    if (days < 7) return `${days} hari lalu`;
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="min-h-screen bg-soft">
      <div className="max-w-2xl mx-auto pt-6 px-4">
        <div className="bg-white shadow-xl rounded-xl overflow-hidden">
          <div className="p-4 border-b" style={{ backgroundColor: 'var(--primary)' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white">🔔 Notifikasi</h1>
                {unreadCount > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </div>
              <a href="/" className="text-white text-sm hover:underline">← Kembali</a>
            </div>
          </div>

          <div className="p-4 border-b flex items-center justify-between bg-gray-50">
            <button
              className="px-4 py-2 text-sm rounded-lg text-white"
              style={{ backgroundColor: 'var(--primary)' }}
              onClick={handleSubscribePush}
              disabled={pushSubscribed}
            >
              {pushSubscribed ? '✓ Push Aktif' : '🔔 Aktifkan Push'}
            </button>
            {unreadCount > 0 && (
              <button
                className="text-sm text-blue-600 hover:underline"
                onClick={() => markAsRead()}
              >
                Tandai semua dibaca
              </button>
            )}
          </div>

          <div className="divide-y max-h-[600px] overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-muted">Memuat...</div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center text-muted">
                <div className="text-4xl mb-2">🔔</div>
                <div>Belum ada notifikasi</div>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                    !notif.is_read ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => handleNotificationClick(notif)}
                >
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">{getNotificationIcon(notif.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className={`font-medium ${!notif.is_read ? 'text-black' : 'text-gray-700'}`}>
                          {notif.title}
                        </span>
                        <span className="text-xs text-muted ml-2 whitespace-nowrap">
                          {formatTime(notif.created_at)}
                        </span>
                      </div>
                      <p className={`text-sm mt-1 ${!notif.is_read ? 'text-gray-800' : 'text-muted'}`}>
                        {notif.message}
                      </p>
                      {notif.data?.url && (
                        <span className="text-xs text-blue-600 mt-1 inline-block">Klik untuk lihat →</span>
                      )}
                    </div>
                    {!notif.is_read && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
