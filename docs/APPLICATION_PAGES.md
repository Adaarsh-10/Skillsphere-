# SkillSphere — Application Pages Documentation

This document catalogs every page implemented in the SkillSphere Svelte 5 frontend (`frontend/src/routes/`), organized by functional module, along with its UI elements, actions, backend API endpoints, database tables, and verified implementation status.

---

## 1. Public & Authentication Pages

### 1.1 Landing Page (`/`)
- **Purpose:** Introduce SkillSphere's unified peer-to-peer skill exchange, Academy courses, and learning communities to prospective users.
- **Main UI Elements:** Sticky `PublicNavbar` with `<PillNav>`, 3-column Bento/Cobalt hero section, match preview card, Academy spotlight card, `48.5K+` community avatar stack, trust strip, *How It Works* 3-step cards, *Platform Capabilities* 4-card grid, *Popular Skills* 5-card grid, dark statistics band, testimonials, and footer.
- **Available User Actions:** Navigate to `/signup` or `/login` (or `/dashboard` when signed in), smooth-scroll to sections, explore trending skills.
- **Main Functionality:** Fetches live platform overview stats and popular skills on mount with graceful fallback to default showcase metrics.
- **Related Components:** `PublicNavbar.svelte`, `PillNav.svelte`, `LogoMark.svelte`.
- **Related Frontend Files:** `frontend/src/routes/public/LandingPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/public/overview` (optional/public).
- **Database Tables:** `profiles`, `courses`, `communities`, `skills`.
- **Implementation Status:** `Implemented`

### 1.2 Sign Up (`/signup`)
- **Purpose:** Register a new SkillSphere account with name, username, email, and password.
- **Main UI Elements:** Split-screen Cobalt gradient brand panel with glass workspace note + 3-step `<Stepper>` form (`Identity`, `Security`, `Confirm`), error alert banner, Terms checkbox.
- **Available User Actions:** Step forward/back, validate inputs per step, submit registration, navigate to `/login`.
- **Main Functionality:** Creates a Supabase Auth user with `full_name` and `username` metadata, then routes to `/onboarding` (when session is active) or `/login` (email confirmation).
- **Related Components:** `Stepper.svelte`, `Input.svelte`, `GlassCard.svelte`, `LogoMark.svelte`.
- **Related Frontend Files:** `frontend/src/routes/auth/SignUpPage.svelte`.
- **Backend API Endpoints:** Supabase Auth `signUp()`.
- **Database Tables:** `auth.users`, `profiles` (via trigger).
- **Implementation Status:** `Implemented`

### 1.3 Login (`/login`)
- **Purpose:** Authenticate existing members and administrators using email or username.
- **Main UI Elements:** Split-screen Cobalt brand panel + login card with `Email or Username` and `Password` inputs, `Remember Me` checkbox, `Forgot password?` link, `Sign In` button, and `Quick Demo Sign-In` buttons (`Member (Maya Lin)`, `Admin Console`).
- **Available User Actions:** Sign in with credentials, use demo quick sign-in, navigate to `/forgot-password` or `/signup`.
- **Main Functionality:** Resolves usernames to email via `/auth/resolve-identifier`, signs in via `supabase.auth.signInWithPassword()`, loads `/me`, and routes to `/onboarding`, `/admin`, or `/dashboard`.
- **Related Components:** `Input.svelte`, `Button.svelte`, `LogoMark.svelte`.
- **Related Frontend Files:** `frontend/src/routes/auth/LoginPage.svelte`.
- **Backend API Endpoints:** `POST /api/v1/auth/resolve-identifier`, `GET /api/v1/me`.
- **Database Tables:** `auth.users`, `profiles`.
- **Implementation Status:** `Implemented`

### 1.4 Forgot Password (`/forgot-password`)
- **Purpose:** Allow users to request a password recovery email.
- **Main UI Elements:** Centered card with `LogoMark`, email input, `Send Reset Link` button, and inbox confirmation state.
- **Available User Actions:** Submit email for reset, return to `/login`.
- **Main Functionality:** Calls `supabase.auth.resetPasswordForEmail()` with `/login` redirect.
- **Related Components:** `Input.svelte`, `Button.svelte`, `LogoMark.svelte`.
- **Related Frontend Files:** `frontend/src/routes/auth/ForgotPasswordPage.svelte`.
- **Backend API Endpoints:** Supabase Auth `resetPasswordForEmail()`.
- **Database Tables:** `auth.users`.
- **Implementation Status:** `Implemented`

---

## 2. User Onboarding

### 2.1 Onboarding Wizard (`/onboarding`)
- **Purpose:** Collect initial profile details, offered skills (teaching), wanted skills (learning), and availability/learning format preferences.
- **Main UI Elements:** 4-step progress bar, personal info inputs, searchable skill catalog selectors with proficiency/priority controls, day-of-week availability toggles, and finish button.
- **Available User Actions:** Edit bio/location, add/remove offered and wanted skills, pick learning format and days, complete onboarding.
- **Main Functionality:** Loads skill catalog from `/skills`, posts complete onboarding payload to `/me/onboarding`, refreshes `auth.loadMe()`, and navigates to `/dashboard`.
- **Related Components:** `ProgressBar.svelte`, `Input.svelte`, `Select.svelte`, `Button.svelte`, `Badge.svelte`, `LogoMark.svelte`.
- **Related Frontend Files:** `frontend/src/routes/auth/OnboardingPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/skills`, `POST /api/v1/me/onboarding`.
- **Database Tables:** `profiles`, `skills`, `user_offered_skills`, `user_wanted_skills`.
- **Implementation Status:** `Implemented`

---

## 3. Dashboard & Profile

### 3.1 User Dashboard (`/dashboard`)
- **Purpose:** Central workspace summarizing active exchanges, enrolled courses, completed sessions, learning hours, recommended partners, upcoming sessions, and community activity.
- **Main UI Elements:** Welcome header with Lime CTA (`Complete Your Profile` / `Update My Skills`), 4 Bento KPI cards (`Active Skill Exchanges`, `Enrolled Courses`, `Completed Sessions`, `Learning Hours`), `8/4` grid with partner match cards, Continue Learning course cards, Upcoming Sessions list, and Community Activity + Notifications panel.
- **Available User Actions:** Send quick exchange request, view partner profiles, continue enrolled courses, join sessions, jump to communities or skills.
- **Main Functionality:** Fetches aggregated dashboard data from `/me/dashboard` and handles quick `POST /exchanges` requests.
- **Related Components:** `AppShell.svelte`, `SurfaceCard.svelte`, `Avatar.svelte`, `Badge.svelte`, `ProgressBar.svelte`, `Skeleton.svelte`.
- **Related Frontend Files:** `frontend/src/routes/dashboard/DashboardPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/me/dashboard`, `POST /api/v1/exchanges`.
- **Database Tables:** `profiles`, `exchange_requests`, `sessions`, `course_enrollments`, `community_posts`, `notifications`.
- **Implementation Status:** `Implemented`

### 3.2 My Profile (`/profile`)
- **Purpose:** Display the authenticated user's public-facing profile, capabilities, availability, offered skills, and wanted skills.
- **Main UI Elements:** Profile header card with avatar, bio, location, timezone, capability badges, availability days, and offered/wanted skill lists.
- **Available User Actions:** Navigate to `/settings` to edit profile or `/skills` to manage skills.
- **Main Functionality:** Reads live `auth.profile` state from `AuthStore`.
- **Related Components:** `AppShell.svelte`, `SurfaceCard.svelte`, `Avatar.svelte`, `Badge.svelte`, `Button.svelte`.
- **Related Frontend Files:** `frontend/src/routes/profile/MyProfilePage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/me`.
- **Database Tables:** `profiles`, `user_offered_skills`, `user_wanted_skills`.
- **Implementation Status:** `Implemented`

### 3.3 Settings (`/settings`)
- **Purpose:** Update profile metadata, bio, location, timezone, learning format, learning goals, and availability.
- **Main UI Elements:** Form inputs for profile fields, learning format select, availability day toggles, and Save button.
- **Available User Actions:** Edit and save profile preferences.
- **Main Functionality:** Sends `PATCH /me` and refreshes `auth.loadMe()`.
- **Related Components:** `AppShell.svelte`, `SurfaceCard.svelte`, `Input.svelte`, `Select.svelte`, `Button.svelte`.
- **Related Frontend Files:** `frontend/src/routes/profile/SettingsPage.svelte`.
- **Backend API Endpoints:** `PATCH /api/v1/me`.
- **Database Tables:** `profiles`.
- **Implementation Status:** `Implemented`

### 3.4 Skill Management (`/skills`)
- **Purpose:** Manage the user's offered skills (with proficiency weights) and wanted skills (with priority weights) used by Cosine Similarity matching.
- **Main UI Elements:** Two-column cards (*Skills I Can Teach* and *Skills I Want to Learn*), `+ Add Skill` buttons, delete buttons, and a 3-step `<Stepper>` modal (`Select Skill` → `Proficiency`/`Priority` → `Confirm`).
- **Available User Actions:** Add offered or wanted skills via the stepper modal, remove existing skills.
- **Main Functionality:** Calls `POST /skills/offered`, `POST /skills/wanted`, and `DELETE /skills/:mode/:id`, then reloads `/me` so match scores refresh.
- **Related Components:** `AppShell.svelte`, `SurfaceCard.svelte`, `Modal.svelte`, `Stepper.svelte`, `Input.svelte`, `Select.svelte`, `Badge.svelte`, `Button.svelte`.
- **Related Frontend Files:** `frontend/src/routes/exchange/SkillManagementPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/skills`, `POST /api/v1/skills/offered`, `DELETE /api/v1/skills/offered/:id`, `POST /api/v1/skills/wanted`, `DELETE /api/v1/skills/wanted/:id`.
- **Database Tables:** `skills`, `user_offered_skills`, `user_wanted_skills`.
- **Implementation Status:** `Implemented`

---

## 4. Skill Exchange

### 4.1 Find Learning Partners (`/partners`)
- **Purpose:** Discover and filter compatible peer partners ranked by bidirectional Cosine Similarity.
- **Main UI Elements:** Search & filter bar (query, category, minimum compatibility score, sort order), responsive grid of `SkillMatchCard`s with `CompatibilityRing`, and Send Exchange Request modal.
- **Available User Actions:** Filter/sort matches, inspect compatibility explanations, view partner profile, send exchange request with custom message and skill pair.
- **Main Functionality:** Queries `GET /matches` with filters and submits `POST /exchanges`.
- **Related Components:** `AppShell.svelte`, `SkillMatchCard.svelte`, `CompatibilityRing.svelte`, `Modal.svelte`, `Input.svelte`, `Select.svelte`, `EmptyState.svelte`.
- **Related Frontend Files:** `frontend/src/routes/exchange/FindPartnersPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/matches`, `POST /api/v1/exchanges`.
- **Database Tables:** `profiles`, `user_offered_skills`, `user_wanted_skills`, `exchange_requests`.
- **Implementation Status:** `Implemented`

### 4.2 Partner Profile (`/partners/:username`)
- **Purpose:** View a prospective partner's full profile, bidirectional match breakdown, offered/wanted skills, availability, and peer reviews.
- **Main UI Elements:** Header with avatar, `CompatibilityRing`, match explanation chips (`matchedTheyTeach`, `matchedYouTeach`), skill lists, reviews list, and Send Request / Message actions.
- **Available User Actions:** Send exchange request, open direct conversation (`/messages/:conversationId`), schedule session.
- **Main Functionality:** Fetches `GET /matches/:username`, initiates conversations via `POST /conversations`, and sends exchange proposals.
- **Related Components:** `AppShell.svelte`, `SurfaceCard.svelte`, `Avatar.svelte`, `Badge.svelte`, `CompatibilityRing.svelte`, `Button.svelte`, `Modal.svelte`.
- **Related Frontend Files:** `frontend/src/routes/exchange/PartnerProfilePage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/matches/:username`, `POST /api/v1/exchanges`, `POST /api/v1/conversations`.
- **Database Tables:** `profiles`, `user_offered_skills`, `user_wanted_skills`, `session_reviews`, `exchange_requests`, `conversations`.
- **Implementation Status:** `Implemented`

### 4.3 Exchange Requests (`/requests`)
- **Purpose:** Manage incoming and outgoing skill exchange proposals.
- **Main UI Elements:** `Tabs` (`Received`, `Sent`), request cards showing partner info, compatibility score, offered/wanted skill pair, message, and status badges.
- **Available User Actions:** Accept or reject received requests, cancel sent requests, open chat or schedule a session for accepted exchanges.
- **Main Functionality:** Loads `GET /exchanges` and invokes `PATCH /exchanges/:id/accept|reject|cancel`.
- **Related Components:** `AppShell.svelte`, `SurfaceCard.svelte`, `Tabs.svelte`, `Avatar.svelte`, `Badge.svelte`, `Button.svelte`, `EmptyState.svelte`.
- **Related Frontend Files:** `frontend/src/routes/exchange/ExchangeRequestsPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/exchanges`, `PATCH /api/v1/exchanges/:id/accept`, `PATCH /api/v1/exchanges/:id/reject`, `PATCH /api/v1/exchanges/:id/cancel`.
- **Database Tables:** `exchange_requests`, `notifications`.
- **Implementation Status:** `Implemented`

### 4.4 Session Management (`/sessions`)
- **Purpose:** Schedule, track, complete, cancel, and review 1-on-1 skill exchange mentoring sessions.
- **Main UI Elements:** `Tabs` (`Upcoming`, `Completed`, `Cancelled`), session cards with partner, role (`mentor`/`learner`), date/time, meeting link, schedule modal, and review modal.
- **Available User Actions:** Schedule a new session, join meeting link, mark session completed/cancelled, submit a star rating & review.
- **Main Functionality:** Uses `GET /sessions`, `POST /sessions`, `PATCH /sessions/:id`, and `POST /sessions/:id/review`.
- **Related Components:** `AppShell.svelte`, `SurfaceCard.svelte`, `Modal.svelte`, `Tabs.svelte`, `Input.svelte`, `Select.svelte`, `Badge.svelte`, `Button.svelte`.
- **Related Frontend Files:** `frontend/src/routes/exchange/SessionsPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/sessions`, `POST /api/v1/sessions`, `PATCH /api/v1/sessions/:id`, `POST /api/v1/sessions/:id/review`.
- **Database Tables:** `sessions`, `session_reviews`, `exchange_requests`.
- **Implementation Status:** `Implemented`

---

## 5. SkillSphere Academy

### 5.1 Academy Marketplace (`/academy`)
- **Purpose:** Browse, search, and filter structured courses across categories, levels, and pricing models.
- **Main UI Elements:** Cobalt feature header, search & filter controls (category, level, pricing), Featured Courses section, and course grid using `CourseCard`.
- **Available User Actions:** Search/filter catalog, open course details, navigate to Creator Studio or My Learning.
- **Main Functionality:** Queries `GET /courses` with filter parameters.
- **Related Components:** `AppShell.svelte`, `CourseCard.svelte`, `SurfaceCard.svelte`, `EmptyState.svelte`, `Skeleton.svelte`.
- **Related Frontend Files:** `frontend/src/routes/academy/MarketplacePage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/courses`.
- **Database Tables:** `courses`, `course_enrollments`.
- **Implementation Status:** `Implemented`

### 5.2 Course Details (`/academy/courses/:slug`)
- **Purpose:** Present full course syllabus, creator info, pricing, ratings, and enrollment/bookmark actions.
- **Main UI Elements:** Dark-blue hero banner with pricing/level badges, module & lesson accordion/list, student reviews, and Enroll / Save / Go to Checkout CTA.
- **Available User Actions:** Enroll directly (free courses), proceed to `/checkout/:courseId` (paid courses), save/unsave course, continue learning if enrolled.
- **Main Functionality:** Loads `GET /courses/:slug` and calls `POST /courses/:id/enroll` or `POST /courses/:id/save`.
- **Related Components:** `AppShell.svelte`, `SurfaceCard.svelte`, `Badge.svelte`, `Button.svelte`.
- **Related Frontend Files:** `frontend/src/routes/academy/CourseDetailsPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/courses/:slug`, `POST /api/v1/courses/:id/enroll`, `POST /api/v1/courses/:id/save`.
- **Database Tables:** `courses`, `course_modules`, `course_lessons`, `course_reviews`, `course_enrollments`, `saved_courses`.
- **Implementation Status:** `Implemented`

### 5.3 Course Learning (`/academy/learn/:slug`)
- **Purpose:** Distraction-free lesson player for video lessons, markdown study notes, quizzes, assignments, and progress tracking.
- **Main UI Elements:** Sticky player topbar with `ProgressBar`, dark `player-bg` video container, lesson notes/quiz/assignment renderer, Mark Complete button, and collapsible curriculum sidebar.
- **Available User Actions:** Switch lessons across modules, answer quiz questions, mark lessons complete, leave course review.
- **Main Functionality:** Loads `GET /courses/:slug/learn` and updates progress via `POST /courses/lessons/:lessonId/complete` and `POST /courses/:id/reviews`.
- **Related Components:** `ProgressBar.svelte`, `SurfaceCard.svelte`, `Badge.svelte`, `Button.svelte`.
- **Related Frontend Files:** `frontend/src/routes/academy/CourseLearningPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/courses/:slug/learn`, `POST /api/v1/courses/lessons/:lessonId/complete`, `POST /api/v1/courses/:id/reviews`.
- **Database Tables:** `courses`, `course_modules`, `course_lessons`, `course_enrollments`, `lesson_progress`, `course_reviews`.
- **Implementation Status:** `Implemented`

### 5.4 My Learning (`/my-learning`)
- **Purpose:** Track enrolled courses, completion progress, and saved/bookmarked courses.
- **Main UI Elements:** `Tabs` (`Enrolled`, `Completed`, `Saved`), `CourseCard` grid with progress bars.
- **Available User Actions:** Resume learning, view saved courses, browse Academy.
- **Main Functionality:** Fetches `GET /courses/my-learning`.
- **Related Components:** `AppShell.svelte`, `Tabs.svelte`, `CourseCard.svelte`, `EmptyState.svelte`.
- **Related Frontend Files:** `frontend/src/routes/academy/MyLearningPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/courses/my-learning`.
- **Database Tables:** `course_enrollments`, `saved_courses`, `courses`.
- **Implementation Status:** `Implemented`

### 5.5 Course Creator Studio (`/creator/courses`)
- **Purpose:** Enable any member to author, structure, price, and publish courses to SkillSphere Academy.
- **Main UI Elements:** Left sidebar listing existing drafts/published courses + right 4-step `<Stepper>` builder (`Course Info`, `Curriculum`, `Pricing`, `Publish`) with module and lesson authoring forms.
- **Available User Actions:** Create new course draft, edit existing course, add modules and lessons (`video`, `notes`, `quiz`, `assignment`), configure pricing, publish course.
- **Main Functionality:** Integrates with `creatorCoursesRouter` endpoints.
- **Related Components:** `AppShell.svelte`, `SurfaceCard.svelte`, `Stepper.svelte`, `Input.svelte`, `Select.svelte`, `Badge.svelte`, `Button.svelte`.
- **Related Frontend Files:** `frontend/src/routes/academy/CreatorStudioPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/creator/courses`, `POST /api/v1/creator/courses`, `GET /api/v1/creator/courses/:id`, `PATCH /api/v1/creator/courses/:id`, `POST /api/v1/creator/courses/:id/modules`, `POST /api/v1/creator/courses/modules/:moduleId/lessons`, `POST /api/v1/creator/courses/:id/publish`.
- **Database Tables:** `courses`, `course_modules`, `course_lessons`.
- **Implementation Status:** `Implemented`

### 5.6 Academy Checkout (`/checkout/:courseId`)
- **Purpose:** Complete simulated/demo payment checkout for paid or subscription Academy courses.
- **Main UI Elements:** Order summary card, billing method selector, and Complete Purchase button.
- **Available User Actions:** Select payment method, confirm purchase, redirect to course learning.
- **Main Functionality:** Calls `POST /payments/checkout` to record transaction and create enrollment.
- **Related Components:** `AppShell.svelte`, `SurfaceCard.svelte`, `Button.svelte`, `Badge.svelte`.
- **Related Frontend Files:** `frontend/src/routes/academy/CheckoutPage.svelte`.
- **Backend API Endpoints:** `POST /api/v1/payments/checkout`.
- **Database Tables:** `transactions`, `course_enrollments`, `courses`.
- **Implementation Status:** `Implemented` (demo checkout flow; no live external payment gateway).

---

## 6. Communities

### 6.1 Community Discovery (`/communities`)
- **Purpose:** Discover public, private, and invite-only learning communities, join groups, or create a new community.
- **Main UI Elements:** Search & category filter bar, *My Communities* and *Discover Communities* `CommunityCard` grids, and a 3-step `<Stepper>` modal (`Identity`, `About & Rules`, `Review`) for creating a community.
- **Available User Actions:** Search/filter communities, join a community, open community details, create a new community.
- **Main Functionality:** Calls `GET /communities`, `POST /communities`, and `POST /communities/:id/join`.
- **Related Components:** `AppShell.svelte`, `CommunityCard.svelte`, `SurfaceCard.svelte`, `Modal.svelte`, `Stepper.svelte`, `Input.svelte`, `Select.svelte`, `EmptyState.svelte`.
- **Related Frontend Files:** `frontend/src/routes/communities/CommunityDiscoveryPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/communities`, `POST /api/v1/communities`, `POST /api/v1/communities/:id/join`.
- **Database Tables:** `communities`, `community_members`.
- **Implementation Status:** `Implemented`

### 6.2 Community Details (`/communities/:slug`)
- **Purpose:** Participate in community discussions, shared resources, member directory, and workshop events.
- **Main UI Elements:** Community hero banner, Join/Leave button, `Tabs` (`Discussions`, `Resources`, `Events`, `Members`), post composer, threaded comments, like buttons, and event RSVP buttons.
- **Available User Actions:** Join/leave community, publish discussion or resource post, comment on posts, like posts, RSVP to events.
- **Main Functionality:** Calls `GET /communities/:slug`, `POST /communities/:id/posts`, `POST /communities/posts/:postId/comments`, `POST /communities/posts/:postId/like`, `POST /communities/events/:eventId/rsvp`, and `DELETE /communities/:id/leave`.
- **Related Components:** `AppShell.svelte`, `SurfaceCard.svelte`, `Tabs.svelte`, `Avatar.svelte`, `Badge.svelte`, `Button.svelte`.
- **Related Frontend Files:** `frontend/src/routes/communities/CommunityDetailsPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/communities/:slug`, `DELETE /api/v1/communities/:id/leave`, `POST /api/v1/communities/:id/posts`, `POST /api/v1/communities/posts/:postId/comments`, `POST /api/v1/communities/posts/:postId/like`, `POST /api/v1/communities/events/:eventId/rsvp`.
- **Database Tables:** `communities`, `community_members`, `community_posts`, `community_comments`, `community_post_likes`, `community_events`, `community_event_rsvps`.
- **Implementation Status:** `Implemented`

---

## 7. Communication

### 7.1 Real-Time Messages (`/messages` and `/messages/:conversationId`)
- **Purpose:** Real-time 1-on-1 messaging between exchange partners and members with online presence and typing indicators.
- **Main UI Elements:** Two-pane chat layout: searchable conversation list with online dots & unread counts + active message thread, typing indicator, attachment upload, and message composer.
- **Available User Actions:** Filter conversations, select conversation, send real-time messages, emit typing status, attach files.
- **Main Functionality:** Loads initial threads via REST (`/conversations`, `/conversations/:id/messages`) and syncs live messages, presence, and typing events via Socket.io (`socketStore`).
- **Related Components:** `AppShell.svelte`, `Avatar.svelte`, `Badge.svelte`, `Button.svelte`.
- **Related Frontend Files:** `frontend/src/routes/communication/MessagesPage.svelte`, `frontend/src/lib/stores/socket.svelte.ts`.
- **Backend API Endpoints:** `GET /api/v1/conversations`, `POST /api/v1/conversations`, `GET /api/v1/conversations/:id/messages`, `POST /api/v1/conversations/:id/messages`, `POST /api/v1/uploads/signed-url`, Socket.io events (`conversation:join`, `message:send`, `typing:start/stop`).
- **Database Tables:** `conversations`, `conversation_participants`, `messages`.
- **Implementation Status:** `Implemented`

### 7.2 Notifications (`/notifications`)
- **Purpose:** View and manage platform notifications across exchanges, sessions, courses, and communities.
- **Main UI Elements:** Filter tabs/buttons (`All`, `Unread`), `Mark all read` button, notification list with category icons, timestamps, and action links.
- **Available User Actions:** Filter notifications, mark individual or all notifications as read, navigate to target `actionUrl`.
- **Main Functionality:** Fetches `GET /notifications` and updates via `PATCH /notifications/:id/read` and `POST /notifications/read-all`, plus live `notification:new` Socket.io updates.
- **Related Components:** `AppShell.svelte`, `SurfaceCard.svelte`, `Badge.svelte`, `Button.svelte`, `EmptyState.svelte`.
- **Related Frontend Files:** `frontend/src/routes/communication/NotificationsPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/notifications`, `PATCH /api/v1/notifications/:id/read`, `POST /api/v1/notifications/read-all`.
- **Database Tables:** `notifications`.
- **Implementation Status:** `Implemented`

---

## 8. Administration

### 8.1 Admin Dashboard (`/admin`)
- **Purpose:** Provide administrators with platform-wide KPIs, activity overview, pending moderation queue, and recent audit logs.
- **Main UI Elements:** Dark-sidebar `AdminShell`, 6 Bento KPI cards (`Registered Users`, `Active Users`, `Published Courses`, `Communities`, `Total Revenue`, `Pending Reports`), activity bar visualization, moderation preview, and audit log feed.
- **Available User Actions:** Navigate to moderation or transactions pages, return to member workspace.
- **Main Functionality:** Fetches `GET /admin/overview` (protected by `requireAdmin`).
- **Related Components:** `AdminShell.svelte`, `SurfaceCard.svelte`, `Badge.svelte`, `Button.svelte`.
- **Related Frontend Files:** `frontend/src/routes/admin/AdminDashboardPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/admin/overview`.
- **Database Tables:** `profiles`, `courses`, `communities`, `transactions`, `moderation_reports`, `admin_audit_logs`.
- **Implementation Status:** `Implemented`

### 8.2 User Management & Moderation (`/admin/moderation`)
- **Purpose:** Manage user account statuses (active/suspended) and resolve moderation/complaint reports.
- **Main UI Elements:** User table/list with status toggle buttons (`Suspend` / `Activate`) and moderation reports queue with `Resolve` / `Dismiss` actions.
- **Available User Actions:** Search/filter users, suspend or reactivate accounts, resolve or dismiss moderation reports.
- **Main Functionality:** Calls `GET /admin/users`, `PATCH /admin/users/:id/status`, `GET /admin/moderation`, and `PATCH /admin/moderation/:id`.
- **Related Components:** `AdminShell.svelte`, `SurfaceCard.svelte`, `Badge.svelte`, `Button.svelte`.
- **Related Frontend Files:** `frontend/src/routes/admin/ModerationPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/admin/users`, `PATCH /api/v1/admin/users/:id/status`, `GET /api/v1/admin/moderation`, `PATCH /api/v1/admin/moderation/:id`.
- **Database Tables:** `profiles`, `moderation_reports`, `admin_audit_logs`.
- **Implementation Status:** `Implemented`

### 8.3 Transactions & Payments (`/admin/transactions`)
- **Purpose:** Audit platform course purchases and subscriptions, and export transaction records as CSV.
- **Main UI Elements:** Transactions table (buyer, course, amount, billing type, status, timestamp) and `Export CSV` button.
- **Available User Actions:** Review transaction history, download CSV export.
- **Main Functionality:** Fetches `GET /admin/transactions` and triggers download from `GET /admin/transactions/export`.
- **Related Components:** `AdminShell.svelte`, `SurfaceCard.svelte`, `Badge.svelte`, `Button.svelte`.
- **Related Frontend Files:** `frontend/src/routes/admin/TransactionsPage.svelte`.
- **Backend API Endpoints:** `GET /api/v1/admin/transactions`, `GET /api/v1/admin/transactions/export`.
- **Database Tables:** `transactions`, `courses`, `profiles`.
- **Implementation Status:** `Implemented`
