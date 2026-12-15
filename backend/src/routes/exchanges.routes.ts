import { Router } from 'express';
import { exchangeRequestCreateSchema } from '@skillsphere/shared';
import { authenticate, AppError } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/errorHandler.js';
import { publicStorageUrl } from '../config/supabase.js';
import { findPartnerMatches } from '../matching/matchService.js';
import { createAndEmitNotification } from '../sockets/index.js';

export const exchangesRouter = Router();

exchangesRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const tab = req.query.tab === 'sent' ? 'sent' : 'incoming';

    const { data, error } = await user.db
      .from('exchange_requests')
      .select(`
        *,
        sender:profiles!exchange_requests_sender_id_fkey(id, username, full_name, avatar_path, location),
        receiver:profiles!exchange_requests_receiver_id_fkey(id, username, full_name, avatar_path, location),
        offered_skill:skills!exchange_requests_offered_skill_id_fkey(id, name),
        wanted_skill:skills!exchange_requests_wanted_skill_id_fkey(id, name)
      `)
      .eq(tab === 'incoming' ? 'receiver_id' : 'sender_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw new AppError(error.message, 400, 'EXCHANGES_FETCH_FAILED');

    const items = (data ?? []).map((row: any) => {
      const p = tab === 'incoming' ? row.sender : row.receiver;
      return {
        id: row.id,
        senderId: row.sender_id,
        receiverId: row.receiver_id,
        partner: {
          id: p.id,
          username: p.username,
          fullName: p.full_name,
          avatarUrl: publicStorageUrl('avatars', p.avatar_path),
          location: p.location ?? ''
        },
        offeredSkill: row.offered_skill ? { id: row.offered_skill.id, name: row.offered_skill.name } : null,
        wantedSkill: row.wanted_skill ? { id: row.wanted_skill.id, name: row.wanted_skill.name } : null,
        compatibilityScore: row.compatibility_score,
        message: row.message,
        status: row.status,
        createdAt: row.created_at,
        respondedAt: row.responded_at
      };
    });

    res.json({ data: items });
  } catch (err) {
    next(err);
  }
});

exchangesRouter.post('/', authenticate, validateBody(exchangeRequestCreateSchema), async (req, res, next) => {
  try {
    const user = req.user!;
    const { receiverId, offeredSkillId, wantedSkillId, message } = req.body;

    if (receiverId === user.id) {
      throw new AppError('Cannot send an exchange request to yourself', 400, 'INVALID_PARTNER');
    }

    const matches = await findPartnerMatches(user.db, user.id);
    const partnerMatch = matches.find((m) => m.userId === receiverId);
    const compatibilityScore = partnerMatch?.score ?? 0;

    const { data, error } = await user.db
      .from('exchange_requests')
      .insert({
        sender_id: user.id,
        receiver_id: receiverId,
        offered_skill_id: offeredSkillId ?? null,
        wanted_skill_id: wantedSkillId ?? null,
        compatibility_score: compatibilityScore,
        message,
        status: 'pending'
      })
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'EXCHANGE_CREATE_FAILED');

    const { data: senderProfile } = await user.db
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single();

    await createAndEmitNotification({
      userId: receiverId,
      category: 'skill_exchange',
      title: `New Exchange Request from ${senderProfile?.full_name ?? 'a peer'}`,
      body: `${senderProfile?.full_name ?? 'A learner'} sent a skill exchange proposal (${compatibilityScore}% match).`,
      entityType: 'exchange_request',
      entityId: data.id,
      actionUrl: '/requests',
      token: user.token
    });

    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});

async function transitionExchange(
  req: any,
  res: any,
  next: any,
  targetStatus: 'accepted' | 'rejected' | 'cancelled'
) {
  try {
    const user = req.user!;
    const { data: existing, error: findErr } = await user.db
      .from('exchange_requests')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (findErr || !existing) throw new AppError('Exchange request not found', 404, 'NOT_FOUND');

    if (targetStatus === 'cancelled' && existing.sender_id !== user.id) {
      throw new AppError('Only the sender can cancel a request', 403, 'FORBIDDEN');
    }
    if ((targetStatus === 'accepted' || targetStatus === 'rejected') && existing.receiver_id !== user.id) {
      throw new AppError('Only the recipient can accept or reject a request', 403, 'FORBIDDEN');
    }
    if (existing.status !== 'pending') {
      throw new AppError('Only pending requests can be updated', 409, 'INVALID_STATE');
    }

    const { data, error } = await user.db
      .from('exchange_requests')
      .update({ status: targetStatus, responded_at: new Date().toISOString() })
      .eq('id', existing.id)
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'EXCHANGE_UPDATE_FAILED');

    const notifyUserId = targetStatus === 'cancelled' ? existing.receiver_id : existing.sender_id;
    await createAndEmitNotification({
      userId: notifyUserId,
      category: 'skill_exchange',
      title: `Exchange request ${targetStatus}`,
      body: `Your skill exchange request was ${targetStatus}.`,
      entityType: 'exchange_request',
      entityId: existing.id,
      actionUrl: '/requests',
      token: user.token
    });

    res.json({ data });
  } catch (err) {
    next(err);
  }
}

exchangesRouter.patch('/:id/accept', authenticate, (req, res, next) =>
  transitionExchange(req, res, next, 'accepted')
);
exchangesRouter.patch('/:id/reject', authenticate, (req, res, next) =>
  transitionExchange(req, res, next, 'rejected')
);
exchangesRouter.patch('/:id/cancel', authenticate, (req, res, next) =>
  transitionExchange(req, res, next, 'cancelled')
);
