-- 0002_exchange_and_sessions.sql
-- Exchange requests, mentoring/exchange sessions, and session reviews

CREATE TABLE IF NOT EXISTS public.exchange_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  offered_skill_id uuid REFERENCES public.skills(id) ON DELETE SET NULL,
  wanted_skill_id uuid REFERENCES public.skills(id) ON DELETE SET NULL,
  compatibility_score smallint NOT NULL DEFAULT 0 CHECK (compatibility_score >= 0 AND compatibility_score <= 100),
  message text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz,
  CHECK (sender_id <> receiver_id)
);

CREATE INDEX IF NOT EXISTS exchange_requests_sender_idx ON public.exchange_requests (sender_id, status);
CREATE INDEX IF NOT EXISTS exchange_requests_receiver_idx ON public.exchange_requests (receiver_id, status);

CREATE TABLE IF NOT EXISTS public.sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exchange_request_id uuid REFERENCES public.exchange_requests(id) ON DELETE SET NULL,
  mentor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  learner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  skill_id uuid REFERENCES public.skills(id) ON DELETE SET NULL,
  title text NOT NULL,
  scheduled_at timestamptz NOT NULL,
  duration_minutes smallint NOT NULL DEFAULT 45 CHECK (duration_minutes >= 15 AND duration_minutes <= 240),
  meeting_link text DEFAULT '',
  notes text DEFAULT '',
  status text NOT NULL DEFAULT 'upcoming'
    CHECK (status IN ('upcoming', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (mentor_id <> learner_id)
);

CREATE INDEX IF NOT EXISTS sessions_mentor_idx ON public.sessions (mentor_id, status, scheduled_at);
CREATE INDEX IF NOT EXISTS sessions_learner_idx ON public.sessions (learner_id, status, scheduled_at);
CREATE INDEX IF NOT EXISTS sessions_request_idx ON public.sessions (exchange_request_id);

CREATE TRIGGER sessions_set_updated_at
  BEFORE UPDATE ON public.sessions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.session_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reviewee_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, reviewer_id),
  CHECK (reviewer_id <> reviewee_id)
);

CREATE INDEX IF NOT EXISTS session_reviews_reviewee_idx ON public.session_reviews (reviewee_id);

ALTER TABLE public.exchange_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_reviews ENABLE ROW LEVEL SECURITY;

-- Exchange Requests RLS
CREATE POLICY exchange_requests_select_participants ON public.exchange_requests
  FOR SELECT TO authenticated
  USING ((select auth.uid()) IN (sender_id, receiver_id) OR (select private.is_admin()));

CREATE POLICY exchange_requests_insert_sender ON public.exchange_requests
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = sender_id);

CREATE POLICY exchange_requests_update_participants ON public.exchange_requests
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) IN (sender_id, receiver_id))
  WITH CHECK ((select auth.uid()) IN (sender_id, receiver_id));

-- Sessions RLS
CREATE POLICY sessions_select_participants ON public.sessions
  FOR SELECT TO authenticated
  USING ((select auth.uid()) IN (mentor_id, learner_id) OR (select private.is_admin()));

CREATE POLICY sessions_insert_participants ON public.sessions
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) IN (mentor_id, learner_id));

CREATE POLICY sessions_update_participants ON public.sessions
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) IN (mentor_id, learner_id))
  WITH CHECK ((select auth.uid()) IN (mentor_id, learner_id));

-- Session Reviews RLS
CREATE POLICY session_reviews_select_all ON public.session_reviews
  FOR SELECT TO authenticated, anon
  USING (true);

CREATE POLICY session_reviews_insert_participant ON public.session_reviews
  FOR INSERT TO authenticated
  WITH CHECK (
    (select auth.uid()) = reviewer_id
    AND EXISTS (
      SELECT 1 FROM public.sessions s
      WHERE s.id = session_id
        AND s.status = 'completed'
        AND (select auth.uid()) IN (s.mentor_id, s.learner_id)
        AND reviewee_id IN (s.mentor_id, s.learner_id)
    )
  );
