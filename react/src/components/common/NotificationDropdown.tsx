// react/src/components/common/NotificationDropdown.tsx
import React from 'react';

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  url?: string;
  timestamp: number;
}

interface Props {
  items: NotificationItem[];
}

export const NotificationDropdown: React.FC<Props> = ({ items }) => {
  return (
    <div className="relative inline-block text-left">
      <div className="btn-primary">Notifications ({items.length})</div>
      <div className="absolute right-0 mt-2 w-80 rounded-xl shadow-xl bg-white border" style={{ zIndex: 1000 }}>
        <div className="max-h-96 overflow-y-auto">
          {items.length === 0 ? (
            <div className="p-4 text-muted">Tidak ada notifikasi.</div>
          ) : (
            items.map((n) => (
              <a key={n.id} href={n.url || '#'} className="block p-3 hover:bg-gray-50">
                <div className="font-semibold text-text">{n.title}</div>
                <div className="text-sm text-muted">{n.body}</div>
                <div className="text-xs text-muted">{new Date(n.timestamp).toLocaleString()}</div>
              </a>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
