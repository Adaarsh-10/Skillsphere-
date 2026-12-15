import { Router } from 'express';
import { authenticate, AppError } from '../middleware/authenticate.js';

export const notificationsRouter = Router();

notificationsRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const category = String(req.query.category ?? '').trim();

    let query = user.db
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(80);

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) throw new AppError(error.message, 400, 'NOTIFICATIONS_FAILED');

    res.json({
      data: (data ?? []).map((n: any) => ({
        id: n.id,
        category: n.category,
        title: n.title,
        body: n.body,
        entityType: n.entity_type,
        entityId: n.entity_id,
        actionUrl: n.action_url,
        isRead: n.is_read,
        createdAt: n.created_at
      }))
    });
  } catch (err) {
    next(err);
  }
});

notificationsRouter.patch('/:id/read', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data, error } = await user.db
      .from('notifications')
      .update({ is_read: true })
      .eq('id', req.params.id)
      .eq('user_id', user.id)
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'MARK_READ_FAILED');
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

notificationsRouter.post('/read-all', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { error } = await user.db
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false);

    if (error) throw new AppError(error.message, 400, 'MARK_ALL_READ_FAILED');
    res.json({ data: { markedAll: true } });
  } catch (err) {
    next(err);
  }
});
