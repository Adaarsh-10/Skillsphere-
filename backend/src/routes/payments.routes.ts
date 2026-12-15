import { Router } from 'express';
import { authenticate, AppError } from '../middleware/authenticate.js';
import { createAndEmitNotification } from '../sockets/index.js';

export const paymentsRouter = Router();

paymentsRouter.post('/checkout', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const courseId = String(req.body?.courseId ?? '');
    const paymentMethod = String(req.body?.paymentMethod ?? 'card_gateway');
    const simulateOutcome = req.body?.simulateOutcome === 'failed' ? 'failed' : 'succeeded';

    const { data: course } = await user.db
      .from('courses')
      .select('id, title, pricing_type, price_cents, currency, status, enrolment_count')
      .eq('id', courseId)
      .single();

    if (!course || course.status !== 'published') {
      throw new AppError('Course not available for checkout', 404, 'COURSE_NOT_FOUND');
    }

    const gatewayReference = `ss_gw_${crypto.randomUUID().slice(0, 12)}`;
    const { data: tx, error } = await user.db
      .from('transactions')
      .insert({
        user_id: user.id,
        course_id: course.id,
        amount_cents: course.price_cents,
        currency: course.currency,
        pricing_type: course.pricing_type,
        payment_method: paymentMethod,
        gateway_reference: gatewayReference,
        status: simulateOutcome,
        metadata: {
          courseTitle: course.title,
          gateway: 'SkillSphere Pay Gateway'
        }
      })
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'CHECKOUT_FAILED');

    if (simulateOutcome === 'failed') {
      return res.status(402).json({
        error: {
          code: 'PAYMENT_DECLINED',
          message: 'Payment could not be authorized. Please try another payment method.',
          details: { transaction: tx }
        }
      });
    }

    await user.db.from('course_enrollments').upsert(
      {
        user_id: user.id,
        course_id: course.id,
        access_type: course.pricing_type,
        subscription_status: 'active'
      },
      { onConflict: 'user_id,course_id' }
    );

    await user.db
      .from('courses')
      .update({ enrolment_count: (course.enrolment_count ?? 0) + 1 })
      .eq('id', course.id);

    await createAndEmitNotification({
      userId: user.id,
      category: 'academy',
      title: `Enrolled in ${course.title}`,
      body: `Payment confirmed (${gatewayReference}). Start learning whenever you are ready!`,
      entityType: 'course',
      entityId: course.id,
      actionUrl: '/my-learning',
      token: user.token
    });

    res.status(201).json({ data: { transaction: tx } });
  } catch (err) {
    next(err);
  }
});

paymentsRouter.get('/transactions', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data, error } = await user.db
      .from('transactions')
      .select('*, course:courses(title, slug)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw new AppError(error.message, 400, 'TRANSACTIONS_FETCH_FAILED');
    res.json({ data: data ?? [] });
  } catch (err) {
    next(err);
  }
});
