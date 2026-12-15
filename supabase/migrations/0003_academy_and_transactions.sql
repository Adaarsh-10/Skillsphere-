-- 0003_academy_and_transactions.sql
-- SkillSphere Academy courses, modules, lessons, enrollments, reviews, saved courses, and transactions

CREATE TABLE IF NOT EXISTS public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  subtitle text DEFAULT '',
  description text DEFAULT '',
  category text NOT NULL,
  level text NOT NULL CHECK (level IN ('Beginner', 'Intermediate', 'Advanced')),
  thumbnail_path text,
  pricing_type text NOT NULL DEFAULT 'free'
    CHECK (pricing_type IN ('free', 'one_time', 'monthly', 'yearly')),
  price_cents integer NOT NULL DEFAULT 0 CHECK (price_cents >= 0),
  currency text NOT NULL DEFAULT 'USD',
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  is_featured boolean NOT NULL DEFAULT false,
  rating_avg numeric(3,2) NOT NULL DEFAULT 0,
  rating_count integer NOT NULL DEFAULT 0,
  enrolment_count integer NOT NULL DEFAULT 0,
  total_duration_minutes integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS courses_creator_idx ON public.courses (creator_id);
CREATE INDEX IF NOT EXISTS courses_status_cat_idx ON public.courses (status, category, level);
CREATE INDEX IF NOT EXISTS courses_title_trgm_idx ON public.courses USING gin (title extensions.gin_trgm_ops);

CREATE TRIGGER courses_set_updated_at
  BEFORE UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.course_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS course_modules_course_idx ON public.course_modules (course_id, sort_order);

CREATE TABLE IF NOT EXISTS public.course_lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id uuid NOT NULL REFERENCES public.course_modules(id) ON DELETE CASCADE,
  title text NOT NULL,
  lesson_type text NOT NULL CHECK (lesson_type IN ('video', 'notes', 'quiz', 'assignment')),
  content_markdown text DEFAULT '',
  media_path text,
  video_url text,
  quiz_json jsonb,
  assignment_prompt text DEFAULT '',
  resources_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  duration_minutes smallint NOT NULL DEFAULT 10 CHECK (duration_minutes >= 0),
  is_preview boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS course_lessons_module_idx ON public.course_lessons (module_id, sort_order);

CREATE TABLE IF NOT EXISTS public.course_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  access_type text NOT NULL DEFAULT 'free'
    CHECK (access_type IN ('free', 'one_time', 'monthly', 'yearly')),
  subscription_status text NOT NULL DEFAULT 'active'
    CHECK (subscription_status IN ('active', 'cancelled', 'expired')),
  progress_pct smallint NOT NULL DEFAULT 0 CHECK (progress_pct >= 0 AND progress_pct <= 100),
  certificate_code text UNIQUE,
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  last_accessed_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  UNIQUE (user_id, course_id)
);

CREATE INDEX IF NOT EXISTS course_enrollments_user_idx ON public.course_enrollments (user_id, last_accessed_at DESC);
CREATE INDEX IF NOT EXISTS course_enrollments_course_idx ON public.course_enrollments (course_id);

CREATE TABLE IF NOT EXISTS public.lesson_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id uuid NOT NULL REFERENCES public.course_enrollments(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.course_lessons(id) ON DELETE CASCADE,
  is_completed boolean NOT NULL DEFAULT false,
  quiz_score smallint CHECK (quiz_score IS NULL OR (quiz_score >= 0 AND quiz_score <= 100)),
  quiz_answers jsonb,
  assignment_submission_text text,
  assignment_submission_path text,
  completed_at timestamptz,
  UNIQUE (enrollment_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS lesson_progress_enrollment_idx ON public.lesson_progress (enrollment_id);
CREATE INDEX IF NOT EXISTS lesson_progress_lesson_idx ON public.lesson_progress (lesson_id);

CREATE TABLE IF NOT EXISTS public.saved_courses (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  saved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_id)
);

CREATE INDEX IF NOT EXISTS saved_courses_course_idx ON public.saved_courses (course_id);

CREATE TABLE IF NOT EXISTS public.course_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (course_id, user_id)
);

CREATE INDEX IF NOT EXISTS course_reviews_course_idx ON public.course_reviews (course_id);
CREATE INDEX IF NOT EXISTS course_reviews_user_idx ON public.course_reviews (user_id);

CREATE TABLE IF NOT EXISTS public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  amount_cents integer NOT NULL CHECK (amount_cents >= 0),
  currency text NOT NULL DEFAULT 'USD',
  pricing_type text NOT NULL CHECK (pricing_type IN ('free', 'one_time', 'monthly', 'yearly')),
  payment_method text NOT NULL,
  gateway_reference text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'succeeded', 'failed', 'refunded')),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS transactions_user_idx ON public.transactions (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS transactions_course_idx ON public.transactions (course_id);
CREATE INDEX IF NOT EXISTS transactions_status_idx ON public.transactions (status, created_at DESC);

-- Enable RLS
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Courses RLS
CREATE POLICY courses_select_visible ON public.courses
  FOR SELECT TO authenticated, anon
  USING (status = 'published' OR (select auth.uid()) = creator_id OR (select private.is_admin()));

CREATE POLICY courses_insert_creator ON public.courses
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = creator_id);

CREATE POLICY courses_update_creator ON public.courses
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = creator_id OR (select private.is_admin()))
  WITH CHECK ((select auth.uid()) = creator_id OR (select private.is_admin()));

CREATE POLICY courses_delete_creator ON public.courses
  FOR DELETE TO authenticated
  USING ((select auth.uid()) = creator_id OR (select private.is_admin()));

-- Modules RLS
CREATE POLICY course_modules_select_visible ON public.course_modules
  FOR SELECT TO authenticated, anon
  USING (
    EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_id
        AND (c.status = 'published' OR c.creator_id = (select auth.uid()) OR (select private.is_admin()))
    )
  );

CREATE POLICY course_modules_write_creator ON public.course_modules
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_id AND c.creator_id = (select auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_id AND c.creator_id = (select auth.uid())
    )
  );

-- Lessons RLS
CREATE POLICY course_lessons_select_authorized ON public.course_lessons
  FOR SELECT TO authenticated, anon
  USING (
    EXISTS (
      SELECT 1 FROM public.course_modules m
      JOIN public.courses c ON c.id = m.course_id
      WHERE m.id = module_id
        AND (
          c.creator_id = (select auth.uid())
          OR (select private.is_admin())
          OR (c.status = 'published' AND (
            is_preview = true
            OR c.pricing_type = 'free'
            OR EXISTS (
              SELECT 1 FROM public.course_enrollments e
              WHERE e.course_id = c.id
                AND e.user_id = (select auth.uid())
                AND e.subscription_status = 'active'
            )
          ))
        )
    )
  );

CREATE POLICY course_lessons_write_creator ON public.course_lessons
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.course_modules m
      JOIN public.courses c ON c.id = m.course_id
      WHERE m.id = module_id AND c.creator_id = (select auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.course_modules m
      JOIN public.courses c ON c.id = m.course_id
      WHERE m.id = module_id AND c.creator_id = (select auth.uid())
    )
  );

-- Enrollments RLS
CREATE POLICY enrollments_select_own ON public.course_enrollments
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id OR (select private.is_admin()) OR EXISTS (
    SELECT 1 FROM public.courses c WHERE c.id = course_id AND c.creator_id = (select auth.uid())
  ));

CREATE POLICY enrollments_insert_own ON public.course_enrollments
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY enrollments_update_own ON public.course_enrollments
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Lesson Progress RLS
CREATE POLICY lesson_progress_own ON public.lesson_progress
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.course_enrollments e
      WHERE e.id = enrollment_id AND e.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.course_enrollments e
      WHERE e.id = enrollment_id AND e.user_id = (select auth.uid())
    )
  );

-- Saved Courses RLS
CREATE POLICY saved_courses_own ON public.saved_courses
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Course Reviews RLS
CREATE POLICY course_reviews_select_all ON public.course_reviews
  FOR SELECT TO authenticated, anon
  USING (true);

CREATE POLICY course_reviews_insert_enrolled ON public.course_reviews
  FOR INSERT TO authenticated
  WITH CHECK (
    (select auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.course_enrollments e
      WHERE e.course_id = course_id AND e.user_id = (select auth.uid())
    )
  );

CREATE POLICY course_reviews_update_own ON public.course_reviews
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Transactions RLS
CREATE POLICY transactions_select_own_or_admin ON public.transactions
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id OR (select private.is_admin()));

CREATE POLICY transactions_insert_own ON public.transactions
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);
