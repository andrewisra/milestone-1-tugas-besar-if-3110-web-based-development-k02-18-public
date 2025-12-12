// components/chat/ChatRoomList.tsx
import React from 'react';
import { ChatRoom } from '../types/chat';

interface ChatRoomListProps {
  rooms: ChatRoom[];
  activeRoomId: string;
  onSelectRoom: (roomId: string) => void;
}

export const ChatRoomList: React.FC<ChatRoomListProps> = ({ rooms, activeRoomId, onSelectRoom }) => {
  return (
    <div className="w-full md:w-64 bg-white border-r flex flex-col">
      <div className="p-4 border-b font-bold text-gray-700">Rooms</div>
      <ul className="flex-1 overflow-y-auto">
        {rooms.map((room) => (
          <li key={room.id}>
            <button
              onClick={() => onSelectRoom(room.id)}
              className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors flex justify-between items-center ${
                activeRoomId === room.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
              }`}
            >
              <span className="font-medium text-gray-700">{room.name}</span>
              {room.unreadCount && room.unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {room.unreadCount}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};