import { Router } from 'express';
import { courseCreateSchema } from '@skillsphere/shared';
import { authenticate, optionalAuth, AppError } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/errorHandler.js';
import { getDbClient, publicStorageUrl } from '../config/supabase.js';

export const coursesRouter = Router();
export const creatorCoursesRouter = Router();

function mapCourseSummary(c: any, enrolledMap?: Map<string, number>, savedSet?: Set<string>) {
  return {
    id: c.id,
    creatorId: c.creator_id,
    creatorName: c.creator?.full_name ?? 'Instructor',
    creatorUsername: c.creator?.username ?? '',
    creatorAvatarUrl: publicStorageUrl('avatars', c.creator?.avatar_path),
    slug: c.slug,
    title: c.title,
    subtitle: c.subtitle ?? '',
    category: c.category,
    level: c.level,
    thumbnailUrl: publicStorageUrl('course-thumbnails', c.thumbnail_path),
    pricingType: c.pricing_type,
    priceCents: c.price_cents,
    currency: c.currency,
    status: c.status,
    isFeatured: c.is_featured,
    ratingAvg: Number(c.rating_avg ?? 0),
    ratingCount: c.rating_count ?? 0,
    enrolmentCount: c.enrolment_count ?? 0,
    totalDurationMinutes: c.total_duration_minutes ?? 0,
    isEnrolled: enrolledMap ? enrolledMap.has(c.id) : false,
    progressPct: enrolledMap?.get(c.id),
    isSaved: savedSet ? savedSet.has(c.id) : false
  };
}

coursesRouter.get('/', optionalAuth, async (req, res, next) => {
  try {
    const db = req.user?.db ?? getDbClient();
    const q = String(req.query.q ?? '').trim();
    const category = String(req.query.category ?? '').trim();
    const level = String(req.query.level ?? '').trim();
    const accessType = String(req.query.accessType ?? '').trim();
    const minRating = Number(req.query.minRating ?? 0);

    let query = db
      .from('courses')
      .select('*, creator:profiles!courses_creator_id_fkey(full_name, username, avatar_path)')
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .order('enrolment_count', { ascending: false });

    if (category && category !== 'All') query = query.eq('category', category);
    if (level && level !== 'All') query = query.eq('level', level);
    if (accessType === 'free') query = query.eq('pricing_type', 'free');
    if (accessType === 'paid') query = query.neq('pricing_type', 'free');
    if (minRating > 0) query = query.gte('rating_avg', minRating);
    if (q) query = query.ilike('title', `%${q}%`);

    const { data, error } = await query;
    if (error) throw new AppError(error.message, 400, 'COURSES_FETCH_FAILED');

    const enrolledMap = new Map<string, number>();
    const savedSet = new Set<string>();
    if (req.user) {
      const [enRes, savRes] = await Promise.all([
        db.from('course_enrollments').select('course_id, progress_pct').eq('user_id', req.user.id),
        db.from('saved_courses').select('course_id').eq('user_id', req.user.id)
      ]);
      for (const e of enRes.data ?? []) enrolledMap.set(e.course_id, e.progress_pct);
      for (const s of savRes.data ?? []) savedSet.add(s.course_id);
    }

    res.json({
      data: (data ?? []).map((c: any) => mapCourseSummary(c, enrolledMap, savedSet))
    });
  } catch (err) {
    next(err);
  }
});

coursesRouter.get('/my-learning', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const [enrollRes, savedRes] = await Promise.all([
      user.db
        .from('course_enrollments')
        .select('*, course:courses(*, creator:profiles!courses_creator_id_fkey(full_name, username, avatar_path))')
        .eq('user_id', user.id)
        .order('last_accessed_at', { ascending: false }),
      user.db
        .from('saved_courses')
        .select('course:courses(*, creator:profiles!courses_creator_id_fkey(full_name, username, avatar_path))')
        .eq('user_id', user.id)
    ]);

    const enrolled = (enrollRes.data ?? []).map((e: any) => ({
      ...mapCourseSummary(e.course),
      isEnrolled: true,
      progressPct: e.progress_pct,
      lastAccessedAt: e.last_accessed_at,
      completedAt: e.completed_at,
      certificateCode: e.certificate_code
    }));

    const saved = (savedRes.data ?? []).map((s: any) => ({
      ...mapCourseSummary(s.course),
      isSaved: true
    }));

    res.json({
      data: {
        inProgress: enrolled.filter((c) => (c.progressPct ?? 0) < 100),
        completed: enrolled.filter((c) => (c.progressPct ?? 0) === 100),
        saved
      }
    });
  } catch (err) {
    next(err);
  }
});

coursesRouter.get('/:slug', optionalAuth, async (req, res, next) => {
  try {
    const db = req.user?.db ?? getDbClient();
    const { data: course, error } = await db
      .from('courses')
      .select('*, creator:profiles!courses_creator_id_fkey(id, full_name, username, avatar_path, bio)')
      .eq('slug', req.params.slug)
      .single();

    if (error || !course) throw new AppError('Course not found', 404, 'COURSE_NOT_FOUND');

    const [modsRes, reviewsRes] = await Promise.all([
      db
        .from('course_modules')
        .select('id, title, description, sort_order, lessons:course_lessons(id, title, lesson_type, duration_minutes, is_preview, sort_order)')
        .eq('course_id', course.id)
        .order('sort_order', { ascending: true }),
      db
        .from('course_reviews')
        .select('id, rating, comment, created_at, user:profiles!course_reviews_user_id_fkey(full_name, username, avatar_path)')
        .eq('course_id', course.id)
        .order('created_at', { ascending: false })
    ]);

    let enrollment = null;
    let isSaved = false;
    if (req.user) {
      const [eRes, sRes] = await Promise.all([
        db
          .from('course_enrollments')
          .select('*')
          .eq('course_id', course.id)
          .eq('user_id', req.user.id)
          .maybeSingle(),
        db
          .from('saved_courses')
          .select('course_id')
          .eq('course_id', course.id)
          .eq('user_id', req.user.id)
          .maybeSingle()
      ]);
      enrollment = eRes.data;
      isSaved = Boolean(sRes.data);
    }

    const modules = (modsRes.data ?? []).map((m: any) => ({
      ...m,
      lessons: (m.lessons ?? []).sort((a: any, b: any) => a.sort_order - b.sort_order)
    }));

    res.json({
      data: {
        ...mapCourseSummary(course),
        description: course.description,
        creatorBio: course.creator?.bio ?? '',
        isEnrolled: Boolean(enrollment),
        progressPct: enrollment?.progress_pct ?? 0,
        isSaved,
        modules,
        reviews: (reviewsRes.data ?? []).map((r: any) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          createdAt: r.created_at,
          userName: r.user?.full_name ?? 'Learner'
        }))
      }
    });
  } catch (err) {
    next(err);
  }
});

coursesRouter.post('/:id/enroll', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data: course } = await user.db
      .from('courses')
      .select('id, pricing_type, status, enrolment_count')
      .eq('id', req.params.id)
      .single();

    if (!course || course.status !== 'published') {
      throw new AppError('Course is not available', 404, 'COURSE_NOT_FOUND');
    }
    if (course.pricing_type !== 'free') {
      throw new AppError('Paid courses must be unlocked via checkout', 402, 'PAYMENT_REQUIRED');
    }

    const { data: enrollment, error } = await user.db
      .from('course_enrollments')
      .upsert(
        {
          user_id: user.id,
          course_id: course.id,
          access_type: 'free',
          subscription_status: 'active'
        },
        { onConflict: 'user_id,course_id' }
      )
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'ENROLL_FAILED');

    await user.db
      .from('courses')
      .update({ enrolment_count: (course.enrolment_count ?? 0) + 1 })
      .eq('id', course.id);

    res.status(201).json({ data: enrollment });
  } catch (err) {
    next(err);
  }
});

coursesRouter.post('/:id/save', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data: existing } = await user.db
      .from('saved_courses')
      .select('course_id')
      .eq('user_id', user.id)
      .eq('course_id', req.params.id)
      .maybeSingle();

    if (existing) {
      await user.db.from('saved_courses').delete().eq('user_id', user.id).eq('course_id', req.params.id);
      return res.json({ data: { saved: false } });
    }

    await user.db.from('saved_courses').insert({ user_id: user.id, course_id: req.params.id });
    res.json({ data: { saved: true } });
  } catch (err) {
    next(err);
  }
});

coursesRouter.get('/:slug/learn', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data: course } = await user.db
      .from('courses')
      .select('*, creator:profiles!courses_creator_id_fkey(full_name, username)')
      .eq('slug', req.params.slug)
      .single();

    if (!course) throw new AppError('Course not found', 404, 'COURSE_NOT_FOUND');

    const { data: enrollment } = await user.db
      .from('course_enrollments')
      .select('*')
      .eq('course_id', course.id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (!enrollment && course.creator_id !== user.id) {
      throw new AppError('Enroll in this course to access lessons', 403, 'NOT_ENROLLED');
    }

    const { data: modules } = await user.db
      .from('course_modules')
      .select('*, lessons:course_lessons(*)')
      .eq('course_id', course.id)
      .order('sort_order', { ascending: true });

    const { data: progressRows } = enrollment
      ? await user.db.from('lesson_progress').select('*').eq('enrollment_id', enrollment.id)
      : { data: [] };

    const progressMap = new Map((progressRows ?? []).map((p: any) => [p.lesson_id, p]));

    const structuredModules = (modules ?? []).map((m: any) => ({
      id: m.id,
      title: m.title,
      description: m.description,
      sortOrder: m.sort_order,
      lessons: (m.lessons ?? [])
        .sort((a: any, b: any) => a.sort_order - b.sort_order)
        .map((l: any) => {
          const prog = progressMap.get(l.id);
          return {
            id: l.id,
            title: l.title,
            lessonType: l.lesson_type,
            contentMarkdown: l.content_markdown,
            videoUrl: l.video_url,
            mediaPath: l.media_path,
            quizJson: l.quiz_json,
            assignmentPrompt: l.assignment_prompt,
            durationMinutes: l.duration_minutes,
            isCompleted: Boolean(prog?.is_completed),
            quizScore: prog?.quiz_score ?? null,
            assignmentSubmissionText: prog?.assignment_submission_text ?? ''
          };
        })
    }));

    if (enrollment) {
      await user.db
        .from('course_enrollments')
        .update({ last_accessed_at: new Date().toISOString() })
        .eq('id', enrollment.id);
    }

    res.json({
      data: {
        course: mapCourseSummary(course),
        enrollment,
        modules: structuredModules
      }
    });
  } catch (err) {
    next(err);
  }
});

coursesRouter.post('/lessons/:lessonId/complete', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data: lesson } = await user.db
      .from('course_lessons')
      .select('id, module_id, quiz_json, course_modules(course_id)')
      .eq('id', req.params.lessonId)
      .single();

    const courseId = (lesson as any)?.course_modules?.course_id;
    if (!lesson || !courseId) throw new AppError('Lesson not found', 404, 'NOT_FOUND');

    const { data: enrollment } = await user.db
      .from('course_enrollments')
      .select('*')
      .eq('course_id', courseId)
      .eq('user_id', user.id)
      .single();

    if (!enrollment) throw new AppError('Not enrolled in course', 403, 'NOT_ENROLLED');

    let quizScore: number | null = null;
    if (req.body?.quizAnswers && lesson.quiz_json?.questions) {
      const qs = lesson.quiz_json.questions as Array<{ id: string; correctIndex: number }>;
      const correct = qs.filter((q) => req.body.quizAnswers[q.id] === q.correctIndex).length;
      quizScore = qs.length > 0 ? Math.round((correct / qs.length) * 100) : 100;
    }

    await user.db.from('lesson_progress').upsert(
      {
        enrollment_id: enrollment.id,
        lesson_id: lesson.id,
        is_completed: true,
        quiz_score: quizScore,
        quiz_answers: req.body?.quizAnswers ?? null,
        assignment_submission_text: req.body?.assignmentText ?? null,
        completed_at: new Date().toISOString()
      },
      { onConflict: 'enrollment_id,lesson_id' }
    );

    // Recompute course progress percentage
    const { data: allMods } = await user.db
      .from('course_modules')
      .select('id, lessons:course_lessons(id)')
      .eq('course_id', courseId);
    const totalLessons = (allMods ?? []).reduce((acc, m: any) => acc + (m.lessons?.length ?? 0), 0);
    const { count: completedCount } = await user.db
      .from('lesson_progress')
      .select('id', { count: 'exact', head: true })
      .eq('enrollment_id', enrollment.id)
      .eq('is_completed', true);

    const progressPct = totalLessons > 0 ? Math.min(100, Math.round(((completedCount ?? 0) / totalLessons) * 100)) : 100;
    const updates: Record<string, unknown> = {
      progress_pct: progressPct,
      last_accessed_at: new Date().toISOString()
    };
    if (progressPct === 100 && !enrollment.completed_at) {
      updates.completed_at = new Date().toISOString();
      updates.certificate_code = enrollment.certificate_code || `SS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    }

    const { data: updatedEnrollment } = await user.db
      .from('course_enrollments')
      .update(updates)
      .eq('id', enrollment.id)
      .select('*')
      .single();

    res.json({ data: { enrollment: updatedEnrollment, quizScore } });
  } catch (err) {
    next(err);
  }
});

coursesRouter.post('/:id/reviews', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const rating = Number(req.body?.rating);
    const comment = String(req.body?.comment ?? '').trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new AppError('Rating must be 1 to 5', 400, 'VALIDATION_ERROR');
    }

    const { data, error } = await user.db
      .from('course_reviews')
      .upsert(
        { course_id: req.params.id, user_id: user.id, rating, comment },
        { onConflict: 'course_id,user_id' }
      )
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'REVIEW_FAILED');

    const { data: allReviews } = await user.db
      .from('course_reviews')
      .select('rating')
      .eq('course_id', req.params.id);

    const count = allReviews?.length ?? 0;
    const avg = count > 0 ? allReviews!.reduce((s, r) => s + r.rating, 0) / count : 0;

    await user.db
      .from('courses')
      .update({ rating_avg: Number(avg.toFixed(2)), rating_count: count })
      .eq('id', req.params.id);

    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});

// Creator Studio Routes
creatorCoursesRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data, error } = await user.db
      .from('courses')
      .select('*, creator:profiles!courses_creator_id_fkey(full_name, username, avatar_path)')
      .eq('creator_id', user.id)
      .order('updated_at', { ascending: false });

    if (error) throw new AppError(error.message, 400, 'CREATOR_COURSES_FAILED');
    res.json({ data: (data ?? []).map((c: any) => mapCourseSummary(c)) });
  } catch (err) {
    next(err);
  }
});

creatorCoursesRouter.post('/', authenticate, validateBody(courseCreateSchema), async (req, res, next) => {
  try {
    const user = req.user!;
    const b = req.body;
    const baseSlug = b.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 6)}`;

    const { data, error } = await user.db
      .from('courses')
      .insert({
        creator_id: user.id,
        slug,
        title: b.title,
        subtitle: b.subtitle,
        description: b.description,
        category: b.category,
        level: b.level,
        pricing_type: b.pricingType,
        price_cents: b.pricingType === 'free' ? 0 : b.priceCents,
        thumbnail_path: b.thumbnailPath ?? null,
        status: 'draft'
      })
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'COURSE_CREATE_FAILED');
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});

creatorCoursesRouter.get('/:id', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data: course, error } = await user.db
      .from('courses')
      .select('*')
      .eq('id', req.params.id)
      .eq('creator_id', user.id)
      .single();

    if (error || !course) throw new AppError('Course not found', 404, 'NOT_FOUND');

    const { data: modules } = await user.db
      .from('course_modules')
      .select('*, lessons:course_lessons(*)')
      .eq('course_id', course.id)
      .order('sort_order', { ascending: true });

    res.json({
      data: {
        ...course,
        modules: (modules ?? []).map((m: any) => ({
          ...m,
          lessons: (m.lessons ?? []).sort((a: any, b: any) => a.sort_order - b.sort_order)
        }))
      }
    });
  } catch (err) {
    next(err);
  }
});

creatorCoursesRouter.patch('/:id', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const allowed: Record<string, unknown> = {};
    for (const [k, col] of [
      ['title', 'title'],
      ['subtitle', 'subtitle'],
      ['description', 'description'],
      ['category', 'category'],
      ['level', 'level'],
      ['pricingType', 'pricing_type'],
      ['priceCents', 'price_cents'],
      ['status', 'status'],
      ['thumbnailPath', 'thumbnail_path']
    ] as const) {
      if (req.body?.[k] !== undefined) allowed[col] = req.body[k];
    }

    const { data, error } = await user.db
      .from('courses')
      .update(allowed)
      .eq('id', req.params.id)
      .eq('creator_id', user.id)
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'COURSE_UPDATE_FAILED');
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

creatorCoursesRouter.post('/:id/modules', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const title = String(req.body?.title ?? '').trim();
    if (!title) throw new AppError('Module title is required', 400, 'VALIDATION_ERROR');

    const { count } = await user.db
      .from('course_modules')
      .select('id', { count: 'exact', head: true })
      .eq('course_id', req.params.id);

    const { data, error } = await user.db
      .from('course_modules')
      .insert({
        course_id: req.params.id,
        title,
        description: String(req.body?.description ?? ''),
        sort_order: (count ?? 0) + 1
      })
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'MODULE_CREATE_FAILED');
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});

creatorCoursesRouter.post('/modules/:moduleId/lessons', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const title = String(req.body?.title ?? '').trim();
    const lessonType = req.body?.lessonType ?? 'video';
    if (!title) throw new AppError('Lesson title is required', 400, 'VALIDATION_ERROR');

    const { count } = await user.db
      .from('course_lessons')
      .select('id', { count: 'exact', head: true })
      .eq('module_id', req.params.moduleId);

    const { data, error } = await user.db
      .from('course_lessons')
      .insert({
        module_id: req.params.moduleId,
        title,
        lesson_type: lessonType,
        content_markdown: String(req.body?.contentMarkdown ?? ''),
        video_url: req.body?.videoUrl ?? null,
        quiz_json: req.body?.quizJson ?? null,
        assignment_prompt: String(req.body?.assignmentPrompt ?? ''),
        duration_minutes: Number(req.body?.durationMinutes ?? 10),
        is_preview: Boolean(req.body?.isPreview),
        sort_order: (count ?? 0) + 1
      })
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'LESSON_CREATE_FAILED');
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});

creatorCoursesRouter.post('/:id/publish', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data, error } = await user.db
      .from('courses')
      .update({ status: 'published' })
      .eq('id', req.params.id)
      .eq('creator_id', user.id)
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'PUBLISH_FAILED');
    res.json({ data });
  } catch (err) {
    next(err);
  }
});
