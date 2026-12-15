import { Router } from 'express';
import { sessionCreateSchema } from '@skillsphere/shared';
import { authenticate, AppError } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/errorHandler.js';
import { publicStorageUrl } from '../config/supabase.js';
import { createAndEmitNotification } from '../sockets/index.js';

export const sessionsRouter = Router();

sessionsRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const statusFilter = typeof req.query.status === 'string' ? req.query.status : undefined;

    let query = user.db
      .from('sessions')
      .select(`
        *,
        mentor:profiles!sessions_mentor_id_fkey(id, username, full_name, avatar_path),
        learner:profiles!sessions_learner_id_fkey(id, username, full_name, avatar_path),
        skill:skills(name),
        reviews:session_reviews(reviewer_id)
      `)
      .or(`mentor_id.eq.${user.id},learner_id.eq.${user.id}`)
      .order('scheduled_at', { ascending: true });

    if (statusFilter && ['upcoming', 'completed', 'cancelled'].includes(statusFilter)) {
      query = query.eq('status', statusFilter);
    }

    const { data, error } = await query;
    if (error) throw new AppError(error.message, 400, 'SESSIONS_FETCH_FAILED');

    const items = (data ?? []).map((s: any) => {
      const isMentor = s.mentor_id === user.id;
      const partner = isMentor ? s.learner : s.mentor;
      return {
        id: s.id,
        exchangeRequestId: s.exchange_request_id,
        mentorId: s.mentor_id,
        learnerId: s.learner_id,
        partner: {
          id: partner.id,
          username: partner.username,
          fullName: partner.full_name,
          avatarUrl: publicStorageUrl('avatars', partner.avatar_path)
        },
        roleInSession: isMentor ? 'mentor' : 'learner',
        skillName: s.skill?.name ?? 'Skill Exchange',
        title: s.title,
        scheduledAt: s.scheduled_at,
        durationMinutes: s.duration_minutes,
        meetingLink: s.meeting_link ?? '',
        notes: s.notes ?? '',
        status: s.status,
        hasReviewed: (s.reviews ?? []).some((r: any) => r.reviewer_id === user.id)
      };
    });

    res.json({ data: items });
  } catch (err) {
    next(err);
  }
});

sessionsRouter.post('/', authenticate, validateBody(sessionCreateSchema), async (req, res, next) => {
  try {
    const user = req.user!;
    const body = req.body;
    const mentorId = body.roleInSession === 'mentor' ? user.id : body.partnerId;
    const learnerId = body.roleInSession === 'mentor' ? body.partnerId : user.id;

    const meetingLink =
      body.meetingLink || `https://meet.skillsphere.dev/${crypto.randomUUID().slice(0, 8)}`;

    const { data, error } = await user.db
      .from('sessions')
      .insert({
        exchange_request_id: body.exchangeRequestId ?? null,
        mentor_id: mentorId,
        learner_id: learnerId,
        skill_id: body.skillId ?? null,
        title: body.title,
        scheduled_at: body.scheduledAt,
        duration_minutes: body.durationMinutes,
        meeting_link: meetingLink,
        notes: body.notes,
        status: 'upcoming'
      })
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'SESSION_CREATE_FAILED');

    await createAndEmitNotification({
      userId: body.partnerId,
      category: 'skill_exchange',
      title: `Session scheduled: ${body.title}`,
      body: `A ${body.durationMinutes}-minute session was scheduled.`,
      entityType: 'session',
      entityId: data.id,
      actionUrl: '/sessions',
      token: user.token
    });

    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});

sessionsRouter.patch('/:id', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const updates: Record<string, unknown> = {};
    if (req.body.scheduledAt) updates.scheduled_at = req.body.scheduledAt;
    if (req.body.durationMinutes) updates.duration_minutes = req.body.durationMinutes;
    if (req.body.notes !== undefined) updates.notes = req.body.notes;
    if (req.body.status && ['upcoming', 'completed', 'cancelled'].includes(req.body.status)) {
      updates.status = req.body.status;
    }

    const { data, error } = await user.db
      .from('sessions')
      .update(updates)
      .eq('id', req.params.id)
      .or(`mentor_id.eq.${user.id},learner_id.eq.${user.id}`)
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'SESSION_UPDATE_FAILED');
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

sessionsRouter.post('/:id/review', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const rating = Number(req.body?.rating);
    const comment = String(req.body?.comment ?? '').trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new AppError('Rating must be between 1 and 5', 400, 'VALIDATION_ERROR');
    }

    const { data: session } = await user.db
      .from('sessions')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (!session || session.status !== 'completed') {
      throw new AppError('Only completed sessions can be reviewed', 400, 'INVALID_SESSION');
    }

    const revieweeId = session.mentor_id === user.id ? session.learner_id : session.mentor_id;
    const { data, error } = await user.db
      .from('session_reviews')
      .insert({
        session_id: session.id,
        reviewer_id: user.id,
        reviewee_id: revieweeId,
        rating,
        comment
      })
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'REVIEW_FAILED');
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});
