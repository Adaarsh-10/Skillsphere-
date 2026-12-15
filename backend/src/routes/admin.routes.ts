import { Router } from 'express';
import { authenticate, requireAdmin, AppError } from '../middleware/authenticate.js';

export const adminRouter = Router();

adminRouter.use(authenticate, requireAdmin);

adminRouter.get('/overview', async (req, res, next) => {
  try {
    const db = req.user!.db;
    const [
      usersCount,
      activeUsersCount,
      coursesCount,
      communitiesCount,
      txRes,
      reportsRes,
      auditRes
    ] = await Promise.all([
      db.from('profiles').select('id', { count: 'exact', head: true }),
      db.from('profiles').select('id', { count: 'exact', head: true }).eq('account_status', 'active'),
      db.from('courses').select('id', { count: 'exact', head: true }).eq('status', 'published'),
      db.from('communities').select('id', { count: 'exact', head: true }),
      db.from('transactions').select('amount_cents, status, pricing_type, created_at'),
      db.from('moderation_reports').select('*, reporter:profiles!moderation_reports_reporter_id_fkey(full_name, username)').order('created_at', { ascending: false }).limit(10),
      db.from('admin_audit_logs').select('*, admin:profiles!admin_audit_logs_admin_id_fkey(full_name)').order('created_at', { ascending: false }).limit(10)
    ]);

    const txs = txRes.data ?? [];
    const succeeded = txs.filter((t) => t.status === 'succeeded');
    const totalRevenueCents = succeeded.reduce((acc, t) => acc + t.amount_cents, 0);
    const pendingReports = (reportsRes.data ?? []).filter((r: any) => r.status === 'pending');

    res.json({
      data: {
        kpis: {
          registeredUsers: usersCount.count ?? 0,
          activeUsers: activeUsersCount.count ?? 0,
          publishedCourses: coursesCount.count ?? 0,
          activeCommunities: communitiesCount.count ?? 0,
          totalTransactions: txs.length,
          totalRevenueCents,
          pendingComplaints: pendingReports.length
        },
        pendingModeration: pendingReports,
        recentAuditLogs: auditRes.data ?? []
      }
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/users', async (req, res, next) => {
  try {
    const db = req.user!.db;
    const q = String(req.query.q ?? '').trim();
    const status = String(req.query.status ?? '').trim();

    let query = db.from('profiles').select('*').order('created_at', { ascending: false });
    if (status && status !== 'all') query = query.eq('account_status', status);
    if (q) query = query.or(`full_name.ilike.%${q}%,username.ilike.%${q}%`);

    const { data, error } = await query;
    if (error) throw new AppError(error.message, 400, 'ADMIN_USERS_FAILED');
    res.json({ data: data ?? [] });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/users/:id/status', async (req, res, next) => {
  try {
    const db = req.user!.db;
    const status = req.body?.status === 'suspended' ? 'suspended' : 'active';
    const { data, error } = await db
      .from('profiles')
      .update({ account_status: status })
      .eq('id', req.params.id)
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'STATUS_UPDATE_FAILED');

    await db.from('admin_audit_logs').insert({
      admin_id: req.user!.id,
      action: status === 'suspended' ? 'suspend_user' : 'reactivate_user',
      target_type: 'user',
      target_id: req.params.id,
      metadata: { status }
    });

    res.json({ data });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/moderation', async (req, res, next) => {
  try {
    const db = req.user!.db;
    const { data, error } = await db
      .from('moderation_reports')
      .select('*, reporter:profiles!moderation_reports_reporter_id_fkey(full_name, username)')
      .order('created_at', { ascending: false });

    if (error) throw new AppError(error.message, 400, 'MODERATION_FETCH_FAILED');
    res.json({ data: data ?? [] });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/moderation/:id', async (req, res, next) => {
  try {
    const db = req.user!.db;
    const status = req.body?.status;
    if (!['approved', 'removed', 'dismissed'].includes(status)) {
      throw new AppError('Invalid moderation decision', 400, 'VALIDATION_ERROR');
    }

    const { data, error } = await db
      .from('moderation_reports')
      .update({
        status,
        reviewed_by: req.user!.id,
        reviewed_at: new Date().toISOString()
      })
      .eq('id', req.params.id)
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'MODERATION_UPDATE_FAILED');

    await db.from('admin_audit_logs').insert({
      admin_id: req.user!.id,
      action: `moderation_${status}`,
      target_type: data.target_type,
      target_id: data.target_id,
      metadata: { reportId: data.id }
    });

    res.json({ data });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/transactions', async (req, res, next) => {
  try {
    const db = req.user!.db;
    const status = String(req.query.status ?? '').trim();
    const pricingType = String(req.query.pricingType ?? '').trim();

    let query = db
      .from('transactions')
      .select('*, user:profiles!transactions_user_id_fkey(full_name, username), course:courses(title, slug)')
      .order('created_at', { ascending: false });

    if (status && status !== 'all') query = query.eq('status', status);
    if (pricingType && pricingType !== 'all') query = query.eq('pricing_type', pricingType);

    const { data, error } = await query;
    if (error) throw new AppError(error.message, 400, 'ADMIN_TX_FAILED');
    res.json({ data: data ?? [] });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/transactions/export', async (req, res, next) => {
  try {
    const db = req.user!.db;
    const { data } = await db
      .from('transactions')
      .select('id, gateway_reference, amount_cents, currency, pricing_type, payment_method, status, created_at, user:profiles!transactions_user_id_fkey(full_name), course:courses(title)')
      .order('created_at', { ascending: false });

    const rows = [
      'id,gateway_reference,user,course,pricing_type,payment_method,amount_usd,status,created_at',
      ...(data ?? []).map((t: any) =>
        [
          t.id,
          t.gateway_reference,
          `"${(t.user?.full_name ?? '').replace(/"/g, '""')}"`,
          `"${(t.course?.title ?? '').replace(/"/g, '""')}"`,
          t.pricing_type,
          t.payment_method,
          (t.amount_cents / 100).toFixed(2),
          t.status,
          t.created_at
        ].join(',')
      )
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="skillsphere-transactions.csv"');
    res.send(rows);
  } catch (err) {
    next(err);
  }
});
