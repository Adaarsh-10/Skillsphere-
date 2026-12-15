import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import type { NotificationCategory } from '@skillsphere/shared';
import { env } from '../config/env.js';
import { getDbClient, supabaseAnon } from '../config/supabase.js';

let ioInstance: Server | null = null;
const onlineUsers = new Map<string, Set<string>>();

export function getIo(): Server | null {
  return ioInstance;
}

export function isUserOnline(userId: string): boolean {
  return (onlineUsers.get(userId)?.size ?? 0) > 0;
}

export async function createAndEmitNotification(params: {
  userId: string;
  category: NotificationCategory;
  title: string;
  body: string;
  entityType?: string;
  entityId?: string | null;
  actionUrl?: string;
  token?: string;
}) {
  const db = getDbClient(params.token);
  const { data } = await db
    .from('notifications')
    .insert({
      user_id: params.userId,
      category: params.category,
      title: params.title,
      body: params.body,
      entity_type: params.entityType ?? '',
      entity_id: params.entityId ?? null,
      action_url: params.actionUrl ?? '/notifications'
    })
    .select('*')
    .maybeSingle();

  if (data && ioInstance) {
    ioInstance.to(`user:${params.userId}`).emit('notification:new', {
      id: data.id,
      category: data.category,
      title: data.title,
      body: data.body,
      entityType: data.entity_type,
      entityId: data.entity_id,
      actionUrl: data.action_url,
      isRead: data.is_read,
      createdAt: data.created_at
    });
  }
}

export function initSocketServer(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: {
      origin: env.corsOrigin,
      credentials: true
    }
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token as string | undefined;
      if (!token) return next(new Error('Unauthorized'));

      const { data, error } = await supabaseAnon.auth.getUser(token);
      if (error || !data.user) return next(new Error('Unauthorized'));

      const db = getDbClient(token);
      const { data: profile } = await db
        .from('profiles')
        .select('account_status')
        .eq('id', data.user.id)
        .maybeSingle();

      if (profile?.account_status === 'suspended') {
        return next(new Error('Account suspended'));
      }

      socket.data.userId = data.user.id;
      socket.data.token = token;
      next();
    } catch {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId as string;
    const token = socket.data.token as string;
    const db = getDbClient(token);

    socket.join(`user:${userId}`);

    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    onlineUsers.get(userId)!.add(socket.id);

    socket.emit('presence:list', [...onlineUsers.keys()]);
    socket.broadcast.emit('presence:update', { userId, online: true });

    socket.on('conversation:join', async ({ conversationId }: { conversationId: string }) => {
      if (!conversationId) return;
      const { data: part } = await db
        .from('conversation_participants')
        .select('conversation_id')
        .eq('conversation_id', conversationId)
        .eq('user_id', userId)
        .maybeSingle();
      if (part) {
        socket.join(`conv:${conversationId}`);
      }
    });

    socket.on('conversation:leave', ({ conversationId }: { conversationId: string }) => {
      if (conversationId) socket.leave(`conv:${conversationId}`);
    });

    socket.on('typing:start', ({ conversationId }: { conversationId: string }) => {
      if (conversationId) {
        socket.to(`conv:${conversationId}`).emit('typing:update', {
          conversationId,
          userId,
          isTyping: true
        });
      }
    });

    socket.on('typing:stop', ({ conversationId }: { conversationId: string }) => {
      if (conversationId) {
        socket.to(`conv:${conversationId}`).emit('typing:update', {
          conversationId,
          userId,
          isTyping: false
        });
      }
    });

    socket.on(
      'message:send',
      async (payload: {
        conversationId: string;
        body: string;
        attachmentPath?: string | null;
        attachmentName?: string | null;
        clientTempId?: string;
      }) => {
        try {
          if (!payload.conversationId || (!payload.body?.trim() && !payload.attachmentPath)) return;

          const { data: part } = await db
            .from('conversation_participants')
            .select('conversation_id')
            .eq('conversation_id', payload.conversationId)
            .eq('user_id', userId)
            .maybeSingle();

          if (!part) return;

          const { data: inserted, error } = await db
            .from('messages')
            .insert({
              conversation_id: payload.conversationId,
              sender_id: userId,
              body: (payload.body ?? '').trim(),
              attachment_path: payload.attachmentPath ?? null,
              attachment_name: payload.attachmentName ?? null
            })
            .select('*')
            .single();

          if (error || !inserted) return;

          await db
            .from('conversations')
            .update({ last_message_at: inserted.created_at })
            .eq('id', payload.conversationId);

          const outMsg = {
            id: inserted.id,
            conversationId: inserted.conversation_id,
            senderId: inserted.sender_id,
            body: inserted.body,
            attachmentPath: inserted.attachment_path,
            attachmentName: inserted.attachment_name,
            createdAt: inserted.created_at,
            clientTempId: payload.clientTempId
          };

          io.to(`conv:${payload.conversationId}`).emit('message:new', outMsg);

          // Notify other participants
          const { data: others } = await db
            .from('conversation_participants')
            .select('user_id')
            .eq('conversation_id', payload.conversationId)
            .neq('user_id', userId);

          for (const other of others ?? []) {
            io.to(`user:${other.user_id}`).emit('message:new', outMsg);
          }
        } catch (err) {
          console.error('Socket message:send error:', err);
        }
      }
    );

    socket.on('disconnect', () => {
      const set = onlineUsers.get(userId);
      if (set) {
        set.delete(socket.id);
        if (set.size === 0) {
          onlineUsers.delete(userId);
          socket.broadcast.emit('presence:update', { userId, online: false });
        }
      }
    });
  });

  ioInstance = io;
  return io;
}
