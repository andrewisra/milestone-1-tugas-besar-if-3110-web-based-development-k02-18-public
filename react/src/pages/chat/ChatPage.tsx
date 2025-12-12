// react/src/pages/chat/ChatPage.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getChatSocket } from '../../services/chatSocketClient';

interface ChatMessage {
  id: string;
  user_id: number;
  user_name: string;
  message: string;
  timestamp: number;
}

function formatTime(timestamp: number): string {
  // timestamp from PHP is Unix timestamp in seconds
  const date = new Date(timestamp * 1000);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  
  if (isToday) {
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function ChatPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const roomId = useMemo(() => params.get('room') || 'general', [params]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function checkSession() {
      try {
        const res = await fetch('/api/session/validate', { credentials: 'include' });
        const data = await res.json();
        if (!data?.user) {
          navigate('/feature-disabled', { state: { reason: 'Anda belum login (PHP session tidak ditemukan).' }, replace: true });
          return;
        }
        if (data?.feature_flags && data.feature_flags.chat_enabled === false) {
          navigate('/feature-disabled', { state: { reason: 'Fitur Chat sedang dinonaktifkan.' }, replace: true });
          return;
        }
      } catch (err) {
        console.error(err);
      }
    }
    checkSession();
    return () => { cancelled = true; };
  }, [navigate]);

  useEffect(() => {
    const socket = getChatSocket();
    socket.emit('join_room', { roomId });

    const onHistory = (payload: { roomId: string; messages: ChatMessage[] }) => {
      if (payload.roomId !== roomId) return;
      setMessages(payload.messages);
      // scroll to bottom
      setTimeout(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight }), 50);
    };

    const onNewMessage = (payload: { roomId: string; message: ChatMessage }) => {
      if (payload.roomId !== roomId) return;
      setMessages((prev) => [...prev, payload.message]);
      setTimeout(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }), 20);
    };

    const onError = (payload: { message: string }) => {
      console.warn('[chat] error', payload.message);
    };

    socket.on('chat_history', onHistory);
    socket.on('new_message', onNewMessage);
    socket.on('chat_error', onError);

    return () => {
      socket.emit('leave_room', { roomId });
      socket.off('chat_history', onHistory);
      socket.off('new_message', onNewMessage);
      socket.off('chat_error', onError);
    };
  }, [roomId]);

  const send = () => {
    const msg = text.trim();
    if (!msg) return;
    const socket = getChatSocket();
    socket.emit('send_message', { roomId, message: msg });
    setText('');
  };
  return (
    <div className="min-h-screen flex flex-col items-center bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="w-full max-w-2xl bg-white shadow-2xl rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Chat Room</h1>
              <p className="text-blue-100 text-sm">{roomId}</p>
            </div>
          </div>
          <a href="/chat" className="text-white/80 hover:text-white transition-colors text-sm flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Kembali
          </a>
        </div>

        {/* Messages */}
        <div ref={listRef} className="h-[450px] overflow-y-auto p-4 bg-gray-50 space-y-3">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <svg className="w-16 h-16 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-lg font-medium">Belum ada pesan</p>
              <p className="text-sm">Mulai percakapan dengan mengirim pesan</p>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="flex flex-col">
                <div className="max-w-[80%] bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                      <span className="text-white text-xs font-bold">{m.user_name.charAt(0).toUpperCase()}</span>
                    </div>
                    <span className="font-semibold text-gray-800 text-sm">{m.user_name}</span>
                    <span className="text-gray-400 text-xs">{formatTime(m.timestamp)}</span>
                  </div>
                  <p className="text-gray-700 pl-8">{m.message}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <div className="p-4 bg-white border-t border-gray-100">
          <div className="flex gap-3">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
              className="flex-1 border border-gray-200 rounded-full px-5 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="Tulis pesan..."
            />
            <button 
              onClick={send}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-full font-medium hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
            >
              <span>Kirim</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
