-- 0001_extensions_and_core_identity.sql
-- Core extensions, private security helpers, profiles, and skill taxonomy

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

-- Helper: check if JWT carries admin role in app_metadata (never user_metadata)
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

REVOKE EXECUTE ON FUNCTION private.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated, service_role;

-- Trigger helper for updated_at columns
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Profiles (1:1 with auth.users, unified single-account model)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  full_name text NOT NULL,
  avatar_path text,
  bio text DEFAULT '',
  location text DEFAULT '',
  timezone text DEFAULT 'UTC',
  learning_format text NOT NULL DEFAULT 'hybrid'
    CHECK (learning_format IN ('1on1_video', 'async_chat', 'group_workshop', 'hybrid')),
  learning_goals text DEFAULT '',
  availability jsonb NOT NULL DEFAULT '{"days":[],"slots":[]}'::jsonb,
  experience_years smallint NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
  onboarding_completed boolean NOT NULL DEFAULT false,
  account_status text NOT NULL DEFAULT 'active'
    CHECK (account_status IN ('active', 'suspended')),
  notification_prefs jsonb NOT NULL DEFAULT '{"exchange":true,"academy":true,"communities":true,"messages":true,"system":true}'::jsonb,
  last_active_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS profiles_username_trgm_idx ON public.profiles USING gin (username extensions.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS profiles_full_name_trgm_idx ON public.profiles USING gin (full_name extensions.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS profiles_location_idx ON public.profiles (location);
CREATE INDEX IF NOT EXISTS profiles_status_idx ON public.profiles (account_status);
CREATE INDEX IF NOT EXISTS profiles_last_active_idx ON public.profiles (last_active_at DESC);

CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Canonical Skill Taxonomy
CREATE TABLE IF NOT EXISTS public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  category text NOT NULL,
  icon text DEFAULT 'auto_awesome',
  description text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS skills_category_idx ON public.skills (category);
CREATE INDEX IF NOT EXISTS skills_name_trgm_idx ON public.skills USING gin (name extensions.gin_trgm_ops);

-- User Offered Skills (Teaching Vector)
CREATE TABLE IF NOT EXISTS public.user_offered_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  proficiency text NOT NULL CHECK (proficiency IN ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
  weight numeric(4,2) NOT NULL CHECK (weight > 0 AND weight <= 1),
  years_experience smallint NOT NULL DEFAULT 1 CHECK (years_experience >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, skill_id)
);

CREATE INDEX IF NOT EXISTS user_offered_skills_user_idx ON public.user_offered_skills (user_id);
CREATE INDEX IF NOT EXISTS user_offered_skills_skill_idx ON public.user_offered_skills (skill_id);

-- User Wanted Skills (Learning Vector)
CREATE TABLE IF NOT EXISTS public.user_wanted_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  priority text NOT NULL CHECK (priority IN ('Low', 'Medium', 'High')),
  weight numeric(4,2) NOT NULL CHECK (weight > 0 AND weight <= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, skill_id)
);

CREATE INDEX IF NOT EXISTS user_wanted_skills_user_idx ON public.user_wanted_skills (user_id);
CREATE INDEX IF NOT EXISTS user_wanted_skills_skill_idx ON public.user_wanted_skills (skill_id);

-- Auto-create profile when a new auth user signs up
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_username text;
  v_full_name text;
BEGIN
  v_full_name := coalesce(nullif(trim(NEW.raw_user_meta_data ->> 'full_name'), ''), split_part(NEW.email, '@', 1));
  v_username := lower(regexp_replace(coalesce(nullif(trim(NEW.raw_user_meta_data ->> 'username'), ''), split_part(NEW.email, '@', 1)), '[^a-zA-Z0-9_]', '', 'g'));
  IF length(v_username) < 3 THEN
    v_username := 'user_' || substr(replace(NEW.id::text, '-', ''), 1, 8);
  END IF;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE username = v_username) THEN
    v_username := v_username || '_' || substr(replace(NEW.id::text, '-', ''), 1, 4);
  END IF;

  INSERT INTO public.profiles (id, username, full_name)
  VALUES (NEW.id, v_username, v_full_name)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.handle_new_user();

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_offered_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_wanted_skills ENABLE ROW LEVEL SECURITY;

-- Profiles RLS
CREATE POLICY profiles_select_public ON public.profiles
  FOR SELECT TO authenticated, anon
  USING (account_status = 'active' OR (select auth.uid()) = id OR (select private.is_admin()));

CREATE POLICY profiles_insert_own ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = id OR (select private.is_admin()))
  WITH CHECK (
    ((select auth.uid()) = id AND account_status = (SELECT p.account_status FROM public.profiles p WHERE p.id = (select auth.uid())))
    OR (select private.is_admin())
  );

-- Skills RLS (publicly readable catalog; admin-managed)
CREATE POLICY skills_select_all ON public.skills
  FOR SELECT TO authenticated, anon
  USING (true);

CREATE POLICY skills_admin_insert ON public.skills
  FOR INSERT TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY skills_admin_update ON public.skills
  FOR UPDATE TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY skills_admin_delete ON public.skills
  FOR DELETE TO authenticated
  USING ((select private.is_admin()));

-- Offered & Wanted Skills RLS
CREATE POLICY offered_skills_select_all ON public.user_offered_skills
  FOR SELECT TO authenticated, anon
  USING (true);

CREATE POLICY offered_skills_insert_own ON public.user_offered_skills
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY offered_skills_update_own ON public.user_offered_skills
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY offered_skills_delete_own ON public.user_offered_skills
  FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY wanted_skills_select_all ON public.user_wanted_skills
  FOR SELECT TO authenticated, anon
  USING (true);

CREATE POLICY wanted_skills_insert_own ON public.user_wanted_skills
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY wanted_skills_update_own ON public.user_wanted_skills
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY wanted_skills_delete_own ON public.user_wanted_skills
  FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);
