# SkillSphere — Database Schema

SkillSphere uses **Supabase PostgreSQL 17** with Row-Level Security (RLS) policies and Storage buckets defined in `supabase/migrations/0001` through `0006`.

## 1. Core Identity & Skills (`0001_extensions_and_core_identity.sql`)
- **`profiles`**: User profile metadata (`id` PK referencing `auth.users`, `username` unique, `full_name`, `avatar_url`, `bio`, `location`, `timezone`, `learning_format`, `learning_goals`, `availability` JSONB, `experience_years`, `onboarding_completed`, `account_status`, `is_learner`, `is_mentor`, `is_creator`, `last_active_at`, `created_at`).
- **`skills`**: Master skill catalog (`id` PK, `slug` unique, `name`, `category`, `icon`, `description`).
- **`user_offered_skills`**: Skills a user can teach (`user_id` FK → `profiles`, `skill_id` FK → `skills`, `proficiency`, `weight`, `years_experience`).
- **`user_wanted_skills`**: Skills a user wants to learn (`user_id` FK → `profiles`, `skill_id` FK → `skills`, `priority`, `weight`).

## 2. Skill Exchange & Sessions (`0002_exchange_and_sessions.sql`)
- **`exchange_requests`**: Peer exchange proposals (`sender_id`, `receiver_id`, `offered_skill_id`, `wanted_skill_id`, `compatibility_score`, `message`, `status`, `created_at`, `responded_at`).
- **`sessions`**: Scheduled 1-on-1 mentoring sessions (`exchange_request_id`, `mentor_id`, `learner_id`, `title`, `scheduled_at`, `duration_minutes`, `meeting_link`, `status`, `notes`).
- **`session_reviews`**: Post-session ratings and feedback (`session_id`, `reviewer_id`, `reviewee_id`, `rating`, `comment`).

## 3. SkillSphere Academy & Transactions (`0003_academy_and_transactions.sql`)
- **`courses`**: Course metadata (`creator_id`, `slug` unique, `title`, `subtitle`, `description`, `category`, `level`, `pricing_type`, `price_cents`, `currency`, `status`, `is_featured`, `rating_avg`, `rating_count`, `total_duration_minutes`).
- **`course_modules`**: Ordered modules per course (`course_id`, `title`, `sort_order`).
- **`course_lessons`**: Lessons per module (`module_id`, `title`, `lesson_type`, `content_markdown`, `video_url`, `quiz_json`, `duration_minutes`, `sort_order`).
- **`course_enrollments`**: User enrollments & completion percentage (`course_id`, `user_id`, `progress_pct`, `enrolled_at`, `completed_at`).
- **`lesson_progress`**: Per-lesson completion tracking (`enrollment_id`, `lesson_id`, `completed_at`).
- **`saved_courses`**: Bookmarked courses (`user_id`, `course_id`).
- **`course_reviews`**: Course ratings and comments (`course_id`, `user_id`, `rating`, `comment`).
- **`transactions`**: Course purchase/subscription records (`user_id`, `course_id`, `amount_cents`, `currency`, `billing_type`, `status`, `reference_code`, `created_at`).

## 4. Communities, Chat, Notifications & Admin (`0004_communities_chat_notifications_admin.sql`)
- **`communities`**: Learning communities (`slug` unique, `name`, `description`, `category`, `visibility`, `rules_markdown`, `creator_id`, `member_count`).
- **`community_members`**: Membership and role (`community_id`, `user_id`, `role`, `status`).
- **`community_posts`**, **`community_comments`**, **`community_post_likes`**: Discussions, resources, replies, and likes.
- **`community_events`**, **`community_event_rsvps`**: Community workshops and RSVP tracking.
- **`conversations`**, **`conversation_participants`**, **`messages`**: 1-on-1 chat threads, participants, and persisted messages (`body`, `attachment_path`, `attachment_name`, `created_at`).
- **`notifications`**: User notifications (`user_id`, `category`, `title`, `body`, `entity_type`, `entity_id`, `action_url`, `is_read`, `created_at`).
- **`moderation_reports`**: User/content reports (`reporter_id`, `target_type`, `target_id`, `reason`, `status`, `resolution_note`, `resolved_by`).
- **`admin_audit_logs`**: Administrative action trail (`admin_id`, `action`, `target_type`, `target_id`, `details`).

## 5. Storage & RLS (`0005` & `0006`)
- Storage buckets and access policies for avatars, course thumbnails, and chat attachments (`0005_storage_buckets_and_policies.sql`).
- Row-Level Security policies and performance indexes across foreign keys and lookup columns (`0006_rls_and_index_polish.sql`).
