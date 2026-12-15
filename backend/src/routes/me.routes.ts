import { Router } from 'express';
import {
  onboardingSchema,
  PROFICIENCY_WEIGHTS,
  PRIORITY_WEIGHTS
} from '@skillsphere/shared';
import { authenticate, AppError } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/errorHandler.js';
import { getDbClient, publicStorageUrl } from '../config/supabase.js';
import { findPartnerMatches } from '../matching/matchService.js';

export const meRouter = Router();

meRouter.get('/public/overview', async (_req, res, next) => {
  try {
    const db = getDbClient();
    const [skillsRes, coursesRes, communitiesRes, profilesRes] = await Promise.all([
      db.from('skills').select('id, slug, name, category, icon, description').limit(10),
      db.from('courses').select('id', { count: 'exact', head: true }).eq('status', 'published'),
      db.from('communities').select('id', { count: 'exact', head: true }).eq('visibility', 'public'),
      db.from('profiles').select('id', { count: 'exact', head: true }).eq('account_status', 'active')
    ]);

    res.json({
      data: {
        stats: {
          activeLearners: profilesRes.count ?? 0,
          publishedCourses: coursesRes.count ?? 0,
          learningCommunities: communitiesRes.count ?? 0
        },
        popularSkills: skillsRes.data ?? []
      }
    });
  } catch (err) {
    next(err);
  }
});

meRouter.post('/auth/resolve-identifier', async (req, res, next) => {
  try {
    const identifier = String(req.body?.identifier ?? '').trim().toLowerCase();
    if (!identifier) {
      throw new AppError('Email or username is required', 400, 'VALIDATION_ERROR');
    }
    if (identifier.includes('@')) {
      return res.json({ data: { email: identifier } });
    }
    const db = getDbClient();
    const clean = identifier.replace(/^@/, '');
    const { data: profile } = await db
      .from('profiles')
      .select('id')
      .eq('username', clean)
      .maybeSingle();

    if (!profile) {
      throw new AppError('No account found with that username', 404, 'USER_NOT_FOUND');
    }

    // Only possible when service role is configured
    const { data: authUser } = await db.auth.admin.getUserById(profile.id).catch(() => ({ data: null } as any));
    if (!authUser?.user?.email) {
      throw new AppError('Please sign in with your email address', 400, 'EMAIL_LOGIN_REQUIRED');
    }

    res.json({ data: { email: authUser.user.email } });
  } catch (err) {
    next(err);
  }
});

meRouter.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const db = user.db;

    await db.from('profiles').update({ last_active_at: new Date().toISOString() }).eq('id', user.id);

    const [profileRes, offeredRes, wantedRes, coursesCountRes, enrollCountRes, notifCountRes, convPartsRes] =
      await Promise.all([
        db.from('profiles').select('*').eq('id', user.id).single(),
        db
          .from('user_offered_skills')
          .select('id, skill_id, proficiency, weight, years_experience, skills(slug, name, category)')
          .eq('user_id', user.id),
        db
          .from('user_wanted_skills')
          .select('id, skill_id, priority, weight, skills(slug, name, category)')
          .eq('user_id', user.id),
        db.from('courses').select('id', { count: 'exact', head: true }).eq('creator_id', user.id),
        db.from('course_enrollments').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
        db
          .from('notifications')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('is_read', false),
        db
          .from('conversation_participants')
          .select('conversation_id, last_read_at')
          .eq('user_id', user.id)
      ]);

    if (profileRes.error || !profileRes.data) {
      throw new AppError('Profile not found', 404, 'PROFILE_NOT_FOUND');
    }

    const p = profileRes.data;
    const offeredSkills = (offeredRes.data ?? []).map((r: any) => ({
      id: r.id,
      skillId: r.skill_id,
      slug: r.skills?.slug ?? '',
      name: r.skills?.name ?? '',
      category: r.skills?.category ?? '',
      proficiency: r.proficiency,
      weight: Number(r.weight),
      yearsExperience: r.years_experience
    }));

    const wantedSkills = (wantedRes.data ?? []).map((r: any) => ({
      id: r.id,
      skillId: r.skill_id,
      slug: r.skills?.slug ?? '',
      name: r.skills?.name ?? '',
      category: r.skills?.category ?? '',
      priority: r.priority,
      weight: Number(r.weight)
    }));

    let unreadMessages = 0;
    for (const part of convPartsRes.data ?? []) {
      const { count } = await db
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .eq('conversation_id', part.conversation_id)
        .neq('sender_id', user.id)
        .gt('created_at', part.last_read_at);
      unreadMessages += count ?? 0;
    }

    res.json({
      data: {
        profile: {
          id: p.id,
          username: p.username,
          fullName: p.full_name,
          email: user.email,
          avatarUrl: publicStorageUrl('avatars', p.avatar_path),
          bio: p.bio ?? '',
          location: p.location ?? '',
          timezone: p.timezone ?? 'UTC',
          learningFormat: p.learning_format,
          learningGoals: p.learning_goals ?? '',
          availability: p.availability ?? { days: [], slots: [] },
          experienceYears: p.experience_years ?? 0,
          onboardingCompleted: p.onboarding_completed,
          accountStatus: p.account_status,
          capabilities: {
            isLearner: true,
            isMentor: offeredSkills.length > 0,
            isCreator: (coursesCountRes.count ?? 0) > 0,
            isAdmin: user.isAdmin
          },
          offeredSkills,
          wantedSkills,
          lastActiveAt: p.last_active_at,
          createdAt: p.created_at
        },
        unreadMessages,
        unreadNotifications: notifCountRes.count ?? 0,
        enrolledCount: enrollCountRes.count ?? 0
      }
    });
  } catch (err) {
    next(err);
  }
});

meRouter.patch('/me', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const allowed: Record<string, unknown> = {};
    const fields = [
      ['fullName', 'full_name'],
      ['bio', 'bio'],
      ['location', 'location'],
      ['timezone', 'timezone'],
      ['learningFormat', 'learning_format'],
      ['learningGoals', 'learning_goals'],
      ['availability', 'availability'],
      ['experienceYears', 'experience_years'],
      ['avatarPath', 'avatar_path'],
      ['notificationPrefs', 'notification_prefs']
    ] as const;

    for (const [bodyKey, colName] of fields) {
      if (req.body?.[bodyKey] !== undefined) {
        allowed[colName] = req.body[bodyKey];
      }
    }

    const { data, error } = await user.db
      .from('profiles')
      .update(allowed)
      .eq('id', user.id)
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'PROFILE_UPDATE_FAILED');
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

meRouter.post('/me/onboarding', authenticate, validateBody(onboardingSchema), async (req, res, next) => {
  try {
    const user = req.user!;
    const body = req.body;

    const { error: profErr } = await user.db
      .from('profiles')
      .update({
        full_name: body.fullName,
        username: body.username.toLowerCase(),
        location: body.location,
        timezone: body.timezone,
        bio: body.bio,
        learning_format: body.learningFormat,
        learning_goals: body.learningGoals,
        availability: body.availability,
        onboarding_completed: true
      })
      .eq('id', user.id);

    if (profErr) throw new AppError(profErr.message, 400, 'ONBOARDING_FAILED');

    await user.db.from('user_offered_skills').delete().eq('user_id', user.id);
    await user.db.from('user_wanted_skills').delete().eq('user_id', user.id);

    const offeredRows = body.offeredSkills.map((s: any) => ({
      user_id: user.id,
      skill_id: s.skillId,
      proficiency: s.proficiency,
      weight: PROFICIENCY_WEIGHTS[s.proficiency as keyof typeof PROFICIENCY_WEIGHTS],
      years_experience: s.yearsExperience ?? 1
    }));

    const wantedRows = body.wantedSkills.map((s: any) => ({
      user_id: user.id,
      skill_id: s.skillId,
      priority: s.priority,
      weight: PRIORITY_WEIGHTS[s.priority as keyof typeof PRIORITY_WEIGHTS]
    }));

    const [offIns, wantIns] = await Promise.all([
      user.db.from('user_offered_skills').insert(offeredRows),
      user.db.from('user_wanted_skills').insert(wantedRows)
    ]);

    if (offIns.error) throw new AppError(offIns.error.message, 400, 'OFFERED_SKILLS_FAILED');
    if (wantIns.error) throw new AppError(wantIns.error.message, 400, 'WANTED_SKILLS_FAILED');

    res.json({ data: { onboardingCompleted: true } });
  } catch (err) {
    next(err);
  }
});

meRouter.get('/me/dashboard', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const db = user.db;

    const [matches, activeExchangesRes, sessionsRes, enrollmentsRes, postsRes, notifsRes] =
      await Promise.all([
        findPartnerMatches(db, user.id, { sort: 'best' }),
        db
          .from('exchange_requests')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'accepted')
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`),
        db
          .from('sessions')
          .select('id, title, scheduled_at, duration_minutes, meeting_link, status, mentor_id, learner_id, mentor:profiles!sessions_mentor_id_fkey(id, full_name, username), learner:profiles!sessions_learner_id_fkey(id, full_name, username)')
          .or(`mentor_id.eq.${user.id},learner_id.eq.${user.id}`)
          .order('scheduled_at', { ascending: true }),
        db
          .from('course_enrollments')
          .select('progress_pct, last_accessed_at, course:courses(id, slug, title, subtitle, category, level, thumbnail_path, pricing_type, price_cents, currency, status, is_featured, rating_avg, rating_count, enrolment_count, total_duration_minutes, creator_id, creator:profiles!courses_creator_id_fkey(full_name, username, avatar_path))')
          .eq('user_id', user.id)
          .order('last_accessed_at', { ascending: false }),
        db
          .from('community_posts')
          .select('id, title, comment_count, created_at, community:communities(slug, name)')
          .order('created_at', { ascending: false })
          .limit(4),
        db
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(3)
      ]);

    const sessions = sessionsRes.data ?? [];
    const upcomingSessions = sessions.filter((s) => s.status === 'upcoming').slice(0, 3);
    const completedSessions = sessions.filter((s) => s.status === 'completed');
    const sessionHours = completedSessions.reduce((acc, s) => acc + (s.duration_minutes ?? 45) / 60, 0);

    const enrollments = enrollmentsRes.data ?? [];
    const continueCourses = enrollments.slice(0, 2).map((e: any) => ({
      id: e.course.id,
      creatorId: e.course.creator_id,
      creatorName: e.course.creator?.full_name ?? 'Instructor',
      creatorUsername: e.course.creator?.username ?? '',
      creatorAvatarUrl: publicStorageUrl('avatars', e.course.creator?.avatar_path),
      slug: e.course.slug,
      title: e.course.title,
      subtitle: e.course.subtitle,
      category: e.course.category,
      level: e.course.level,
      thumbnailUrl: publicStorageUrl('course-thumbnails', e.course.thumbnail_path),
      pricingType: e.course.pricing_type,
      priceCents: e.course.price_cents,
      currency: e.course.currency,
      status: e.course.status,
      isFeatured: e.course.is_featured,
      ratingAvg: Number(e.course.rating_avg),
      ratingCount: e.course.rating_count,
      enrolmentCount: e.course.enrolment_count,
      totalDurationMinutes: e.course.total_duration_minutes,
      isEnrolled: true,
      progressPct: e.progress_pct
    }));

    const courseHours = enrollments.reduce(
      (acc: number, e: any) =>
        acc + ((e.course?.total_duration_minutes ?? 0) * (e.progress_pct / 100)) / 60,
      0
    );

    res.json({
      data: {
        kpis: {
          activeExchanges: activeExchangesRes.count ?? 0,
          enrolledCourses: enrollments.length,
          completedSessions: completedSessions.length,
          learningHours: Number((sessionHours + courseHours).toFixed(1))
        },
        recommendedPartners: matches.slice(0, 3),
        continueCourses,
        upcomingSessions: upcomingSessions.map((s: any) => {
          const isMentor = s.mentor_id === user.id;
          const partner = isMentor ? s.learner : s.mentor;
          return {
            id: s.id,
            title: s.title,
            scheduledAt: s.scheduled_at,
            durationMinutes: s.duration_minutes,
            meetingLink: s.meeting_link,
            partnerName: partner?.full_name ?? 'Partner',
            roleInSession: isMentor ? 'mentor' : 'learner'
          };
        }),
        recentDiscussions: (postsRes.data ?? []).map((p: any) => ({
          id: p.id,
          title: p.title,
          commentCount: p.comment_count,
          createdAt: p.created_at,
          communitySlug: p.community?.slug,
          communityName: p.community?.name
        })),
        recentNotifications: notifsRes.data ?? []
      }
    });
  } catch (err) {
    next(err);
  }
});
