// components/chat/MessageInput.tsx
import React, { useState, KeyboardEvent } from 'react';

interface MessageInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({ onSend, disabled }) => {
  const [text, setText] = useState('');

  const handleSend = () => {
    if (text.trim() && !disabled) {
      onSend(text.trim());
      setText('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="flex gap-2 mt-3 bg-white p-2 rounded-lg border">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        className="flex-1 outline-none text-gray-700 px-2"
        placeholder="Tulis pesan..."
      />
      <button 
        onClick={handleSend}
        disabled={disabled || !text.trim()}
        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
          disabled || !text.trim() 
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        Kirim
      </button>
    </div>
  );
};