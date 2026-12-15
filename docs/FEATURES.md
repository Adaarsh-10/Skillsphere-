# SkillSphere — Features & Workflows

## 1. User Capabilities & Roles
SkillSphere uses a **unified capability model**:
- **Member (`isLearner`, `isMentor`, `isCreator`):** Every registered user can list offered/wanted skills, send/accept exchange requests, schedule sessions, enroll in courses, author courses in Creator Studio, join/create communities, and chat in real time.
- **Administrator (`app_metadata.role === 'admin'`):** Authorized users gain access to `/admin`, `/admin/moderation`, and `/admin/transactions` via `requireAdmin`.

## 2. Implemented Features

### Authentication & Onboarding
- Email/password sign-up (`<Stepper>` 3-step registration) and email or username login (`/auth/resolve-identifier`).
- Password recovery via Supabase Auth email reset.
- 4-step Onboarding Wizard capturing profile bio, learning format, availability days, offered skills, and wanted skills.

### Skill Exchange & Cosine Similarity Matching
- Weighted offered skills (`Beginner` 0.25 → `Expert` 1.0) and wanted skills (`Low` 0.33 → `High` 1.0).
- Bidirectional Cosine Similarity ranking (`GET /api/v1/matches`) with filterable search, category, minimum score, and compatibility explanation strings.
- Exchange request lifecycle (`pending` → `accepted` / `rejected` / `cancelled`) with automatic notifications.
- 1-on-1 session scheduling, completion tracking, and peer reviews.

### SkillSphere Academy
- Course catalog with search, category, level, and pricing filters (`free`, `one_time`, `monthly`, `yearly`).
- Course details with module/lesson syllabus, reviews, and bookmarking (`saved_courses`).
- Distraction-free Course Learning player supporting video, markdown notes, quizzes, and assignments with lesson completion progress.
- 4-step `<Stepper>` Course Creator Studio for drafting, adding modules/lessons, setting pricing, and publishing.
- Demo checkout (`POST /api/v1/payments/checkout`) creating transaction records and course enrollments.

### Learning Communities
- Public, private, and invite-only communities with 3-step `<Stepper>` creation modal.
- Community discussions, resource posts, threaded comments, post likes, and workshop event RSVPs.

### Real-Time Communication & Notifications
- Socket.io 1-on-1 chat with JWT handshake authentication, online presence (`presence:list`, `presence:update`), typing indicators (`typing:start`/`stop`), and optimistic message deduplication (`clientTempId`).
- Live notification delivery (`notification:new`) and notification center (`/notifications`).

### Administration
- Platform KPIs (`GET /api/v1/admin/overview`), user suspension/activation (`PATCH /api/v1/admin/users/:id/status`), moderation report resolution (`PATCH /api/v1/admin/moderation/:id`), and CSV transaction export (`GET /api/v1/admin/transactions/export`).

## 3. Planned Enhancements
- Live Stripe/payment gateway integration.
- Built-in WebRTC video calling for 1-on-1 sessions.
