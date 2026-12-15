-- 0005_storage_buckets_and_policies.sql
-- Supabase Storage buckets and RLS policies (INSERT + SELECT + UPDATE for upserts)

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('course-thumbnails', 'course-thumbnails', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('community-assets', 'community-assets', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('course-media', 'course-media', false, 104857600, ARRAY['video/mp4', 'video/webm', 'application/pdf', 'text/markdown']),
  ('chat-attachments', 'chat-attachments', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain']),
  ('assignment-submissions', 'assignment-submissions', false, 15728640, ARRAY['application/pdf', 'application/zip', 'text/plain', 'image/png', 'image/jpeg'])
ON CONFLICT (id) DO NOTHING;

-- Avatars: public read, user manages own folder (<user_id>/*)
CREATE POLICY avatars_select_all ON storage.objects
  FOR SELECT TO authenticated, anon
  USING (bucket_id = 'avatars');

CREATE POLICY avatars_insert_own ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text);

CREATE POLICY avatars_update_own ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text)
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text);

CREATE POLICY avatars_delete_own ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text);

-- Course Thumbnails & Community Assets: public read, owner folder upload
CREATE POLICY public_assets_select ON storage.objects
  FOR SELECT TO authenticated, anon
  USING (bucket_id IN ('course-thumbnails', 'community-assets'));

CREATE POLICY public_assets_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('course-thumbnails', 'community-assets') AND (storage.foldername(name))[1] = (select auth.uid())::text);

CREATE POLICY public_assets_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id IN ('course-thumbnails', 'community-assets') AND (storage.foldername(name))[1] = (select auth.uid())::text)
  WITH CHECK (bucket_id IN ('course-thumbnails', 'community-assets') AND (storage.foldername(name))[1] = (select auth.uid())::text);

CREATE POLICY public_assets_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id IN ('course-thumbnails', 'community-assets') AND (storage.foldername(name))[1] = (select auth.uid())::text);

-- Private Buckets: owner folder upload/read (backend issues signed URLs for enrolled learners / chat peers)
CREATE POLICY private_assets_select_own ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id IN ('course-media', 'chat-attachments', 'assignment-submissions')
    AND ((storage.foldername(name))[1] = (select auth.uid())::text OR (select private.is_admin()))
  );

CREATE POLICY private_assets_insert_own ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN ('course-media', 'chat-attachments', 'assignment-submissions')
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

CREATE POLICY private_assets_update_own ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id IN ('course-media', 'chat-attachments', 'assignment-submissions')
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  )
  WITH CHECK (
    bucket_id IN ('course-media', 'chat-attachments', 'assignment-submissions')
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

CREATE POLICY private_assets_delete_own ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id IN ('course-media', 'chat-attachments', 'assignment-submissions')
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );
