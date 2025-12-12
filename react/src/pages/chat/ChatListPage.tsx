// react/src/pages/chat/ChatListPage.tsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface Conversation {
  id: number;
  room_id: string;
  other_user_id: number;
  other_user_name: string;
  other_user_role: string;
  last_message: string;
  last_message_time: number;
  unread_count: number;
}

interface CurrentUser {
  user_id: number;
  name: string;
  role: string;
}

export default function ChatListPage() {
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ user_id: number; name: string; role: string; store_name?: string }[]>([]);
  const [searching, setSearching] = useState(false);

  // Check session and load conversations
  useEffect(() => {
    async function init() {
      try {
        const res = await fetch('/api/session/validate', { credentials: 'include' });
        const data = await res.json();
        if (!data?.user) {
          navigate('/feature-disabled', { state: { reason: 'Anda belum login.' }, replace: true });
          return;
        }
        if (data?.feature_flags?.chat_enabled === false) {
          navigate('/feature-disabled', { state: { reason: 'Fitur Chat sedang dinonaktifkan.' }, replace: true });
          return;
        }
        setCurrentUser(data.user);
        loadConversations();
      } catch (err) {
        console.error(err);
      }
    }
    init();
  }, [navigate]);

  async function loadConversations() {
    try {
      const res = await fetch('/chat/conversations', { credentials: 'include' });
      const data = await res.json();
      if (Array.isArray(data.conversations)) {
        setConversations(data.conversations);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setLoading(false);
    }
  }

  async function searchUsers(query: string) {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(`/chat/search-users?q=${encodeURIComponent(query)}`, { credentials: 'include' });
      const data = await res.json();
      if (Array.isArray(data.users)) {
        setSearchResults(data.users);
      }
    } catch (err) {
      console.error('Failed to search users:', err);
    } finally {
      setSearching(false);
    }
  }

  function startChat(otherUserId: number, otherUserName: string) {
    // Create a consistent room ID for private chat (smaller user ID first)
    if (!currentUser) return;
    const ids = [currentUser.user_id, otherUserId].sort((a, b) => a - b);
    const roomId = `private_${ids[0]}_${ids[1]}`;
    navigate(`/chat/room?room=${roomId}&with=${otherUserId}&name=${encodeURIComponent(otherUserName)}`);
  }

  function openConversation(conv: Conversation) {
    navigate(`/chat/room?room=${conv.room_id}&with=${conv.other_user_id}&name=${encodeURIComponent(conv.other_user_name)}`);
  }

  function formatTime(timestamp: number) {
    const date = new Date(timestamp * 1000);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Kemarin';
    } else if (days < 7) {
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { day: 'numeric', month: 'short' });
    }
  }

  return (
    <div className="min-h-screen bg-soft">
      <div className="max-w-2xl mx-auto pt-6 px-4">
        <div className="bg-white shadow-xl rounded-xl overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b" style={{ backgroundColor: 'var(--primary)' }}>
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-white">Pesan</h1>
              <a href="/" className="text-white text-sm hover:underline">← Kembali ke Beranda</a>
            </div>
          </div>

          {/* Search */}
          <div className="p-4 border-b">
            <input
              type="text"
              placeholder="Cari pengguna untuk memulai chat..."
              className="w-full border rounded-lg px-4 py-2"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                searchUsers(e.target.value);
              }}
            />
            
            {/* Search Results */}
            {searchQuery && (
              <div className="mt-2 border rounded-lg max-h-48 overflow-y-auto">
                {searching ? (
                  <div className="p-3 text-center text-muted">Mencari...</div>
                ) : searchResults.length === 0 ? (
                  <div className="p-3 text-center text-muted">Tidak ditemukan</div>
                ) : (
                  searchResults.map((user) => (
                    <div
                      key={user.user_id}
                      className="p-3 hover:bg-gray-50 cursor-pointer flex items-center justify-between"
                      onClick={() => {
                        startChat(user.user_id, user.name);
                        setSearchQuery('');
                        setSearchResults([]);
                      }}
                    >
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-muted">
                          {user.role === 'SELLER' ? `Penjual${user.store_name ? ` - ${user.store_name}` : ''}` : 'Pembeli'}
                        </div>
                      </div>
                      <span className="text-sm text-blue-600">Chat →</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Conversations List */}
          <div className="divide-y">
            {loading ? (
              <div className="p-8 text-center text-muted">Memuat...</div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center text-muted">
                <div className="text-4xl mb-2">💬</div>
                <div>Belum ada percakapan</div>
                <div className="text-sm mt-1">Cari pengguna di atas untuk memulai chat</div>
              </div>
            ) : (
              conversations.map((conv) => (
                <div
                  key={conv.id}
                  className="p-4 hover:bg-gray-50 cursor-pointer flex items-center gap-3"
                  onClick={() => openConversation(conv)}
                >
                  {/* Avatar */}
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                    style={{ backgroundColor: 'var(--primary)' }}
                  >
                    {conv.other_user_name.charAt(0).toUpperCase()}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium truncate">{conv.other_user_name}</span>
                      <span className="text-xs text-muted ml-2">{formatTime(conv.last_message_time)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted truncate">{conv.last_message || 'Mulai percakapan...'}</span>
                      {conv.unread_count > 0 && (
                        <span
                          className="ml-2 px-2 py-0.5 text-xs text-white rounded-full"
                          style={{ backgroundColor: 'var(--primary)' }}
                        >
                          {conv.unread_count}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted">
                      {conv.other_user_role === 'SELLER' ? '🏪 Penjual' : '🛒 Pembeli'}
                    </div>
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
