export interface ChatMessage {
  id: string;
  user_id: number;
  user_name: string;
  message: string;
  timestamp: number;
}

export interface ChatRoom {
  id: string;
  name: string;
  unreadCount?: number;
}