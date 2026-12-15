-- 0004_communities_chat_notifications_admin.sql
-- Communities, posts, workshops, real-time messaging, notifications, moderation, and audit logs

CREATE TABLE IF NOT EXISTS public.communities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text DEFAULT '',
  category text NOT NULL,
  visibility text NOT NULL DEFAULT 'public'
    CHECK (visibility IN ('public', 'private', 'invite_only')),
  cover_path text,
  rules_markdown text DEFAULT '',
  member_count integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS communities_owner_idx ON public.communities (owner_id);
CREATE INDEX IF NOT EXISTS communities_visibility_cat_idx ON public.communities (visibility, category);
CREATE INDEX IF NOT EXISTS communities_name_trgm_idx ON public.communities USING gin (name extensions.gin_trgm_ops);

CREATE TRIGGER communities_set_updated_at
  BEFORE UPDATE ON public.communities
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.community_members (
  community_id uuid NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member'
    CHECK (role IN ('owner', 'admin', 'moderator', 'member')),
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'pending', 'banned')),
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (community_id, user_id)
);

CREATE INDEX IF NOT EXISTS community_members_user_idx ON public.community_members (user_id, status);

CREATE TABLE IF NOT EXISTS public.community_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text DEFAULT '',
  body text NOT NULL,
  post_type text NOT NULL DEFAULT 'discussion'
    CHECK (post_type IN ('discussion', 'resource')),
  resource_url text,
  attachment_path text,
  like_count integer NOT NULL DEFAULT 0,
  comment_count integer NOT NULL DEFAULT 0,
  is_pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS community_posts_comm_idx ON public.community_posts (community_id, created_at DESC);
CREATE INDEX IF NOT EXISTS community_posts_author_idx ON public.community_posts (author_id);

CREATE TRIGGER community_posts_set_updated_at
  BEFORE UPDATE ON public.community_posts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.community_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS community_comments_post_idx ON public.community_comments (post_id, created_at ASC);
CREATE INDEX IF NOT EXISTS community_comments_author_idx ON public.community_comments (author_id);

CREATE TABLE IF NOT EXISTS public.community_post_likes (
  post_id uuid NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);

CREATE INDEX IF NOT EXISTS community_post_likes_user_idx ON public.community_post_likes (user_id);

CREATE TABLE IF NOT EXISTS public.community_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  host_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  starts_at timestamptz NOT NULL,
  duration_minutes smallint NOT NULL DEFAULT 60,
  meeting_link text DEFAULT '',
  rsvp_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS community_events_comm_idx ON public.community_events (community_id, starts_at ASC);
CREATE INDEX IF NOT EXISTS community_events_host_idx ON public.community_events (host_id);

CREATE TABLE IF NOT EXISTS public.community_event_rsvps (
  event_id uuid NOT NULL REFERENCES public.community_events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, user_id)
);

CREATE INDEX IF NOT EXISTS community_event_rsvps_user_idx ON public.community_event_rsvps (user_id);

-- Real-Time Messaging
CREATE TABLE IF NOT EXISTS public.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'direct' CHECK (type IN ('direct', 'community')),
  community_id uuid REFERENCES public.communities(id) ON DELETE CASCADE,
  last_message_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS conversations_last_msg_idx ON public.conversations (last_message_at DESC);
CREATE INDEX IF NOT EXISTS conversations_community_idx ON public.conversations (community_id);

CREATE TABLE IF NOT EXISTS public.conversation_participants (
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  last_read_at timestamptz NOT NULL DEFAULT now(),
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, user_id)
);

CREATE INDEX IF NOT EXISTS conversation_participants_user_idx ON public.conversation_participants (user_id);

CREATE TABLE IF NOT EXISTS public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL DEFAULT '',
  attachment_path text,
  attachment_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS messages_conv_created_idx ON public.messages (conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS messages_sender_idx ON public.messages (sender_id);

-- Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('skill_exchange', 'academy', 'communities', 'messages', 'system')),
  title text NOT NULL,
  body text NOT NULL,
  entity_type text DEFAULT '',
  entity_id uuid,
  action_url text DEFAULT '/notifications',
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS notifications_user_read_idx ON public.notifications (user_id, is_read, created_at DESC);

-- Moderation & Admin Audit Logs
CREATE TABLE IF NOT EXISTS public.moderation_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_type text NOT NULL CHECK (target_type IN ('user', 'course', 'post', 'comment', 'message')),
  target_id uuid NOT NULL,
  reason text NOT NULL,
  details text DEFAULT '',
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'removed', 'dismissed')),
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS moderation_reports_status_idx ON public.moderation_reports (status, created_at DESC);
CREATE INDEX IF NOT EXISTS moderation_reports_reporter_idx ON public.moderation_reports (reporter_id);

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action text NOT NULL,
  target_type text NOT NULL,
  target_id uuid NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_audit_logs_admin_idx ON public.admin_audit_logs (admin_id, created_at DESC);

-- Private non-recursive RLS helper functions (with explicit auth.uid() checks & search_path='')
CREATE OR REPLACE FUNCTION private.is_community_member(p_community_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.community_members cm
    WHERE cm.community_id = p_community_id
      AND cm.user_id = (select auth.uid())
      AND cm.status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION private.is_community_moderator(p_community_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.community_members cm
    WHERE cm.community_id = p_community_id
      AND cm.user_id = (select auth.uid())
      AND cm.status = 'active'
      AND cm.role IN ('owner', 'admin', 'moderator')
  );
$$;

CREATE OR REPLACE FUNCTION private.is_conversation_participant(p_conversation_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.conversation_participants cp
    WHERE cp.conversation_id = p_conversation_id
      AND cp.user_id = (select auth.uid())
  );
$$;

REVOKE EXECUTE ON FUNCTION private.is_community_member(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION private.is_community_moderator(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION private.is_conversation_participant(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_community_member(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_community_moderator(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_conversation_participant(uuid) TO authenticated, service_role;

-- Enable RLS
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_event_rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Communities Policies
CREATE POLICY communities_select_visible ON public.communities
  FOR SELECT TO authenticated, anon
  USING (visibility = 'public' OR (select private.is_community_member(id)) OR owner_id = (select auth.uid()) OR (select private.is_admin()));

CREATE POLICY communities_insert_auth ON public.communities
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = owner_id);

CREATE POLICY communities_update_owner_or_mod ON public.communities
  FOR UPDATE TO authenticated
  USING (owner_id = (select auth.uid()) OR (select private.is_community_moderator(id)) OR (select private.is_admin()))
  WITH CHECK (owner_id = (select auth.uid()) OR (select private.is_community_moderator(id)) OR (select private.is_admin()));

-- Community Members Policies
CREATE POLICY community_members_select ON public.community_members
  FOR SELECT TO authenticated
  USING ((select private.is_community_member(community_id)) OR user_id = (select auth.uid()) OR (select private.is_admin()));

CREATE POLICY community_members_insert_self ON public.community_members
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY community_members_update_mod ON public.community_members
  FOR UPDATE TO authenticated
  USING ((select private.is_community_moderator(community_id)) OR (select private.is_admin()))
  WITH CHECK ((select private.is_community_moderator(community_id)) OR (select private.is_admin()));

CREATE POLICY community_members_delete_self_or_mod ON public.community_members
  FOR DELETE TO authenticated
  USING (user_id = (select auth.uid()) OR (select private.is_community_moderator(community_id)) OR (select private.is_admin()));

-- Community Posts, Comments, Likes, Events
CREATE POLICY community_posts_select ON public.community_posts
  FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.communities c WHERE c.id = community_id AND c.visibility = 'public')
    OR (select private.is_community_member(community_id))
    OR (select private.is_admin())
  );

CREATE POLICY community_posts_insert ON public.community_posts
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = author_id AND (select private.is_community_member(community_id)));

CREATE POLICY community_posts_update ON public.community_posts
  FOR UPDATE TO authenticated
  USING (author_id = (select auth.uid()) OR (select private.is_community_moderator(community_id)) OR (select private.is_admin()))
  WITH CHECK (author_id = (select auth.uid()) OR (select private.is_community_moderator(community_id)) OR (select private.is_admin()));

CREATE POLICY community_posts_delete ON public.community_posts
  FOR DELETE TO authenticated
  USING (author_id = (select auth.uid()) OR (select private.is_community_moderator(community_id)) OR (select private.is_admin()));

CREATE POLICY community_comments_select ON public.community_comments
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.community_posts p
      JOIN public.communities c ON c.id = p.community_id
      WHERE p.id = post_id AND (c.visibility = 'public' OR (select private.is_community_member(c.id)) OR (select private.is_admin()))
    )
  );

CREATE POLICY community_comments_insert ON public.community_comments
  FOR INSERT TO authenticated
  WITH CHECK (
    (select auth.uid()) = author_id
    AND EXISTS (
      SELECT 1 FROM public.community_posts p
      WHERE p.id = post_id AND (select private.is_community_member(p.community_id))
    )
  );

CREATE POLICY community_post_likes_own ON public.community_post_likes
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY community_events_select ON public.community_events
  FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.communities c WHERE c.id = community_id AND c.visibility = 'public')
    OR (select private.is_community_member(community_id))
  );

CREATE POLICY community_events_write ON public.community_events
  FOR ALL TO authenticated
  USING ((select private.is_community_moderator(community_id)) OR host_id = (select auth.uid()))
  WITH CHECK ((select private.is_community_moderator(community_id)) OR host_id = (select auth.uid()));

CREATE POLICY community_event_rsvps_own ON public.community_event_rsvps
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Conversations & Messages Policies
CREATE POLICY conversations_select_participant ON public.conversations
  FOR SELECT TO authenticated
  USING ((select private.is_conversation_participant(id)));

CREATE POLICY conversation_participants_select ON public.conversation_participants
  FOR SELECT TO authenticated
  USING ((select private.is_conversation_participant(conversation_id)));

CREATE POLICY conversation_participants_update_own ON public.conversation_participants
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY messages_select_participant ON public.messages
  FOR SELECT TO authenticated
  USING ((select private.is_conversation_participant(conversation_id)));

CREATE POLICY messages_insert_participant ON public.messages
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = sender_id AND (select private.is_conversation_participant(conversation_id)));

-- Notifications Policies
CREATE POLICY notifications_select_own ON public.notifications
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY notifications_update_own ON public.notifications
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Moderation Reports & Admin Audit Logs Policies
CREATE POLICY moderation_reports_select ON public.moderation_reports
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = reporter_id OR (select private.is_admin()));

CREATE POLICY moderation_reports_insert ON public.moderation_reports
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = reporter_id);

CREATE POLICY moderation_reports_admin_update ON public.moderation_reports
  FOR UPDATE TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY admin_audit_logs_admin_only ON public.admin_audit_logs
  FOR ALL TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));
