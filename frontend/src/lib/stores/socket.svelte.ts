import { io, type Socket } from 'socket.io-client';
import type { ChatMessage, NotificationItem } from '@skillsphere/shared';
import { toast } from './toast.svelte';

const SOCKET_URL = (import.meta.env.VITE_SOCKET_URL as string) || 'http://localhost:4000';

class SocketStore {
  socket = $state<Socket | null>(null);
  connected = $state(false);
  onlineUserIds = $state<Set<string>>(new Set());
  typingMap = $state<Record<string, string[]>>({});
  private messageListeners = new Set<(msg: ChatMessage) => void>();
  private notificationListeners = new Set<(n: NotificationItem) => void>();

  connect(token: string) {
    if (this.socket?.connected) return;
    this.socket?.disconnect();

    const s = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5
    });

    s.on('connect', () => {
      this.connected = true;
    });

    s.on('disconnect', () => {
      this.connected = false;
    });

    s.on('presence:list', (userIds: string[]) => {
      this.onlineUserIds = new Set(userIds);
    });

    s.on('presence:update', ({ userId, online }: { userId: string; online: boolean }) => {
      const next = new Set(this.onlineUserIds);
      if (online) next.add(userId);
      else next.delete(userId);
      this.onlineUserIds = next;
    });

    s.on('message:new', (msg: ChatMessage) => {
      for (const fn of this.messageListeners) fn(msg);
    });

    s.on('typing:update', ({ conversationId, userId, isTyping }: { conversationId: string; userId: string; isTyping: boolean }) => {
      const current = new Set(this.typingMap[conversationId] ?? []);
      if (isTyping) current.add(userId);
      else current.delete(userId);
      this.typingMap = { ...this.typingMap, [conversationId]: [...current] };
    });

    s.on('notification:new', (item: NotificationItem) => {
      toast.push(item.title, 'info', item.body);
      for (const fn of this.notificationListeners) fn(item);
    });

    this.socket = s;
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
    this.connected = false;
  }

  joinConversation(conversationId: string) {
    this.socket?.emit('conversation:join', { conversationId });
  }

  leaveConversation(conversationId: string) {
    this.socket?.emit('conversation:leave', { conversationId });
  }

  sendMessage(payload: {
    conversationId: string;
    body: string;
    attachmentPath?: string | null;
    attachmentName?: string | null;
    clientTempId?: string;
  }) {
    this.socket?.emit('message:send', payload);
  }

  emitTyping(conversationId: string, isTyping: boolean) {
    this.socket?.emit(isTyping ? 'typing:start' : 'typing:stop', { conversationId });
  }

  onMessage(cb: (msg: ChatMessage) => void) {
    this.messageListeners.add(cb);
    return () => this.messageListeners.delete(cb);
  }

  onNotification(cb: (n: NotificationItem) => void) {
    this.notificationListeners.add(cb);
    return () => this.notificationListeners.delete(cb);
  }
}

export const socketStore = new SocketStore();
