import { Router } from 'express';
import { chatMessageSchema } from '@skillsphere/shared';
import { authenticate, AppError } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/errorHandler.js';
import { publicStorageUrl } from '../config/supabase.js';
import { getIo, isUserOnline } from '../sockets/index.js';

export const messagesRouter = Router();

messagesRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data: myParts, error } = await user.db
      .from('conversation_participants')
      .select('conversation_id, last_read_at, conversation:conversations(id, type, last_message_at)')
      .eq('user_id', user.id);

    if (error) throw new AppError(error.message, 400, 'CONVERSATIONS_FAILED');

    const convList = await Promise.all(
      (myParts ?? []).map(async (part: any) => {
        const [otherRes, lastMsgRes, unreadRes] = await Promise.all([
          user.db
            .from('conversation_participants')
            .select('user:profiles(id, username, full_name, avatar_path, bio)')
            .eq('conversation_id', part.conversation_id)
            .neq('user_id', user.id)
            .limit(1)
            .maybeSingle(),
          user.db
            .from('messages')
            .select('*')
            .eq('conversation_id', part.conversation_id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle(),
          user.db
            .from('messages')
            .select('id', { count: 'exact', head: true })
            .eq('conversation_id', part.conversation_id)
            .neq('sender_id', user.id)
            .gt('created_at', part.last_read_at)
        ]);

        const peer = (otherRes.data as any)?.user;
        return {
          id: part.conversation_id,
          type: part.conversation?.type ?? 'direct',
          lastMessageAt: part.conversation?.last_message_at,
          unreadCount: unreadRes.count ?? 0,
          lastMessage: lastMsgRes.data
            ? {
                body: lastMsgRes.data.body || (lastMsgRes.data.attachment_name ? `📎 ${lastMsgRes.data.attachment_name}` : ''),
                createdAt: lastMsgRes.data.created_at
              }
            : null,
          partner: peer
            ? {
                id: peer.id,
                username: peer.username,
                fullName: peer.full_name,
                avatarUrl: publicStorageUrl('avatars', peer.avatar_path),
                bio: peer.bio ?? '',
                online: isUserOnline(peer.id)
              }
            : null
        };
      })
    );

    convList.sort(
      (a, b) => new Date(b.lastMessageAt ?? 0).getTime() - new Date(a.lastMessageAt ?? 0).getTime()
    );

    res.json({ data: convList });
  } catch (err) {
    next(err);
  }
});

messagesRouter.post('/', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const partnerId = String(req.body?.partnerId ?? '');
    if (!partnerId || partnerId === user.id) {
      throw new AppError('Valid partnerId is required', 400, 'VALIDATION_ERROR');
    }

    const { data: myConvs } = await user.db
      .from('conversation_participants')
      .select('conversation_id')
      .eq('user_id', user.id);

    const myConvIds = (myConvs ?? []).map((c) => c.conversation_id);
    if (myConvIds.length > 0) {
      const { data: existing } = await user.db
        .from('conversation_participants')
        .select('conversation_id')
        .in('conversation_id', myConvIds)
        .eq('user_id', partnerId)
        .limit(1)
        .maybeSingle();

      if (existing) {
        return res.json({ data: { id: existing.conversation_id } });
      }
    }

    const { data: conv, error } = await user.db
      .from('conversations')
      .insert({ type: 'direct' })
      .select('*')
      .single();

    if (error || !conv) throw new AppError(error?.message || 'Failed to create conversation', 400, 'CONV_CREATE_FAILED');

    await user.db.from('conversation_participants').insert([
      { conversation_id: conv.id, user_id: user.id },
      { conversation_id: conv.id, user_id: partnerId }
    ]);

    res.status(201).json({ data: { id: conv.id } });
  } catch (err) {
    next(err);
  }
});

messagesRouter.get('/:id/messages', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data: msgs, error } = await user.db
      .from('messages')
      .select('*')
      .eq('conversation_id', req.params.id)
      .order('created_at', { ascending: true })
      .limit(100);

    if (error) throw new AppError(error.message, 400, 'MESSAGES_FETCH_FAILED');

    await user.db
      .from('conversation_participants')
      .update({ last_read_at: new Date().toISOString() })
      .eq('conversation_id', req.params.id)
      .eq('user_id', user.id);

    res.json({
      data: (msgs ?? []).map((m: any) => ({
        id: m.id,
        conversationId: m.conversation_id,
        senderId: m.sender_id,
        body: m.body,
        attachmentPath: m.attachment_path,
        attachmentName: m.attachment_name,
        createdAt: m.created_at
      }))
    });
  } catch (err) {
    next(err);
  }
});

messagesRouter.post('/:id/messages', authenticate, validateBody(chatMessageSchema), async (req, res, next) => {
  try {
    const user = req.user!;
    const b = req.body;
    const { data: inserted, error } = await user.db
      .from('messages')
      .insert({
        conversation_id: req.params.id,
        sender_id: user.id,
        body: b.body,
        attachment_path: b.attachmentPath ?? null,
        attachment_name: b.attachmentName ?? null
      })
      .select('*')
      .single();

    if (error || !inserted) throw new AppError(error?.message || 'Send failed', 400, 'SEND_FAILED');

    await user.db
      .from('conversations')
      .update({ last_message_at: inserted.created_at })
      .eq('id', req.params.id);

    const out = {
      id: inserted.id,
      conversationId: inserted.conversation_id,
      senderId: inserted.sender_id,
      body: inserted.body,
      attachmentPath: inserted.attachment_path,
      attachmentName: inserted.attachment_name,
      createdAt: inserted.created_at,
      clientTempId: b.clientTempId
    };

    getIo()?.to(`conv:${req.params.id}`).emit('message:new', out);
    res.status(201).json({ data: out });
  } catch (err) {
    next(err);
  }
});
