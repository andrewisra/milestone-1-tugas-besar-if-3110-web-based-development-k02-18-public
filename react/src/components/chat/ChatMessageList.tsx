// components/chat/ChatMessageList.tsx
import React, { useEffect, useRef } from 'react';
import { ChatMessage } from '../types/chat';

interface ChatMessageListProps {
  messages: ChatMessage[];
  currentUserId?: number; // Optional: to style "my" messages differently
}

export const ChatMessageList: React.FC<ChatMessageListProps> = ({ messages, currentUserId }) => {
  const listRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTo({
        top: listRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted bg-gray-50 border rounded-lg">
        <p>Belum ada pesan. Mulai percakapan!</p>
      </div>
    );
  }

  return (
    <div 
      ref={listRef} 
      className="border rounded-lg p-4 h-96 overflow-y-auto bg-gray-50 flex flex-col gap-3"
    >
      {messages.map((m) => {
        const isMe = currentUserId === m.user_id;
        return (
          <div 
            key={m.id} 
            className={`flex flex-col max-w-[80%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}
          >
            <div className={`px-4 py-2 rounded-lg text-sm ${isMe ? 'bg-blue-600 text-white' : 'bg-white border text-gray-800'}`}>
              {m.message}
            </div>
            <span className="text-xs text-gray-400 mt-1">
              {!isMe && <span className="font-bold mr-1">{m.user_name}</span>}
              {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        );
      })}
    </div>
  );
};