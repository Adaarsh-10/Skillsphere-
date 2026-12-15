-- 0006_rls_and_index_polish.sql
-- Covering FK indexes, non-overlapping RLS policies, and revoking anon grants on private tables

CREATE INDEX IF NOT EXISTS exchange_requests_offered_skill_idx ON public.exchange_requests (offered_skill_id);
CREATE INDEX IF NOT EXISTS exchange_requests_wanted_skill_idx ON public.exchange_requests (wanted_skill_id);
CREATE INDEX IF NOT EXISTS moderation_reports_reviewed_by_idx ON public.moderation_reports (reviewed_by);
CREATE INDEX IF NOT EXISTS session_reviews_reviewer_idx ON public.session_reviews (reviewer_id);
CREATE INDEX IF NOT EXISTS sessions_skill_idx ON public.sessions (skill_id);

-- Split FOR ALL policies so SELECT does not overlap with write policies
DROP POLICY IF EXISTS course_modules_write_creator ON public.course_modules;
CREATE POLICY course_modules_insert_creator ON public.course_modules
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.courses c WHERE c.id = course_id AND c.creator_id = (select auth.uid())));
CREATE POLICY course_modules_update_creator ON public.course_modules
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.courses c WHERE c.id = course_id AND c.creator_id = (select auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.courses c WHERE c.id = course_id AND c.creator_id = (select auth.uid())));
CREATE POLICY course_modules_delete_creator ON public.course_modules
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.courses c WHERE c.id = course_id AND c.creator_id = (select auth.uid())));

DROP POLICY IF EXISTS course_lessons_write_creator ON public.course_lessons;
CREATE POLICY course_lessons_insert_creator ON public.course_lessons
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.course_modules m JOIN public.courses c ON c.id = m.course_id WHERE m.id = module_id AND c.creator_id = (select auth.uid())));
CREATE POLICY course_lessons_update_creator ON public.course_lessons
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.course_modules m JOIN public.courses c ON c.id = m.course_id WHERE m.id = module_id AND c.creator_id = (select auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.course_modules m JOIN public.courses c ON c.id = m.course_id WHERE m.id = module_id AND c.creator_id = (select auth.uid())));
CREATE POLICY course_lessons_delete_creator ON public.course_lessons
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.course_modules m JOIN public.courses c ON c.id = m.course_id WHERE m.id = module_id AND c.creator_id = (select auth.uid())));

DROP POLICY IF EXISTS community_events_write ON public.community_events;
CREATE POLICY community_events_insert ON public.community_events
  FOR INSERT TO authenticated
  WITH CHECK ((select private.is_community_moderator(community_id)) OR host_id = (select auth.uid()));
CREATE POLICY community_events_update ON public.community_events
  FOR UPDATE TO authenticated
  USING ((select private.is_community_moderator(community_id)) OR host_id = (select auth.uid()))
  WITH CHECK ((select private.is_community_moderator(community_id)) OR host_id = (select auth.uid()));
CREATE POLICY community_events_delete ON public.community_events
  FOR DELETE TO authenticated
  USING ((select private.is_community_moderator(community_id)) OR host_id = (select auth.uid()));

-- Revoke anon privileges on authenticated-only tables
REVOKE ALL ON TABLE
  public.admin_audit_logs,
  public.moderation_reports,
  public.notifications,
  public.conversations,
  public.conversation_participants,
  public.messages,
  public.transactions,
  public.course_enrollments,
  public.lesson_progress,
  public.saved_courses,
  public.exchange_requests,
  public.sessions,
  public.community_members,
  public.community_posts,
  public.community_comments,
  public.community_post_likes,
  public.community_events,
  public.community_event_rsvps
FROM anon;
