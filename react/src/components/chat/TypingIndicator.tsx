// components/chat/TypingIndicator.tsx
import React from 'react';

interface TypingIndicatorProps {
  typingUsers: string[]; // List of names currently typing
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ typingUsers }) => {
  if (typingUsers.length === 0) return null;

  const text = typingUsers.length === 1 
    ? `${typingUsers[0]} sedang mengetik...`
    : `${typingUsers.length} orang sedang mengetik...`;

  return (
    <div className="text-xs text-gray-500 italic px-4 py-1 animate-pulse h-6">
      {text}
    </div>
  );
};