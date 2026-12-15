# SkillSphere — API Documentation

**Base URL:** `http://localhost:4000/api/v1`  
**Authentication:** `Authorization: Bearer <supabase_access_token>` (required unless marked **Public** or **Optional Auth**).  
**Response Envelope:** Success responses return `{ "data": ... }`; errors return `{ "error": { "code": "...", "message": "...", "details"?: ... } }`.

---

## 1. Health & Identity
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | API status page (HTML) or JSON metadata |
| `GET` | `/api/v1/health` | Public | Health check (`{ status: "ok", service: "skillsphere-api" }`) |
| `GET` | `/api/v1/public/overview` | Public | Landing page stats and popular skills |
| `POST` | `/api/v1/auth/resolve-identifier` | Public | Resolve username to email for login |
| `GET` | `/api/v1/me` | Required | Current user profile + unread message/notification counts |
| `PATCH` | `/api/v1/me` | Required | Update profile fields and availability |
| `POST` | `/api/v1/me/onboarding` | Required | Save onboarding profile, offered skills, and wanted skills |
| `GET` | `/api/v1/me/dashboard` | Required | Aggregated dashboard KPIs, matches, courses, sessions, activity |

## 2. Skills & Matching
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/skills` | Public | List skill catalog |
| `POST` | `/api/v1/skills/offered` | Required | Add/update an offered skill |
| `DELETE` | `/api/v1/skills/offered/:id` | Required | Remove an offered skill |
| `POST` | `/api/v1/skills/wanted` | Required | Add/update a wanted skill |
| `DELETE` | `/api/v1/skills/wanted/:id` | Required | Remove a wanted skill |
| `GET` | `/api/v1/matches` | Required | Ranked Cosine Similarity partner matches (supports `q`, `category`, `minScore`, `sort`) |
| `GET` | `/api/v1/matches/:username` | Required | Detailed partner profile, match breakdown, and reviews |

## 3. Exchanges & Sessions
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/exchanges` | Required | List sent and received exchange requests |
| `POST` | `/api/v1/exchanges` | Required | Send a new exchange request |
| `PATCH` | `/api/v1/exchanges/:id/accept` | Required | Accept a received request |
| `PATCH` | `/api/v1/exchanges/:id/reject` | Required | Reject a received request |
| `PATCH` | `/api/v1/exchanges/:id/cancel` | Required | Cancel a sent request |
| `GET` | `/api/v1/sessions` | Required | List mentoring sessions |
| `POST` | `/api/v1/sessions` | Required | Schedule a new session |
| `PATCH` | `/api/v1/sessions/:id` | Required | Update session status (`completed` / `cancelled`) |
| `POST` | `/api/v1/sessions/:id/review` | Required | Submit a session rating & review |

## 4. Academy, Creator Studio & Payments
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/courses` | Optional | Browse published courses |
| `GET` | `/api/v1/courses/my-learning` | Required | Enrolled, completed, and saved courses |
| `GET` | `/api/v1/courses/:slug` | Optional | Course details, syllabus, and reviews |
| `POST` | `/api/v1/courses/:id/enroll` | Required | Enroll in a free course |
| `POST` | `/api/v1/courses/:id/save` | Required | Toggle course bookmark |
| `GET` | `/api/v1/courses/:slug/learn` | Required | Course player payload (modules, lessons, progress) |
| `POST` | `/api/v1/courses/lessons/:lessonId/complete` | Required | Mark a lesson completed and recalculate progress |
| `POST` | `/api/v1/courses/:id/reviews` | Required | Submit a course review |
| `GET` | `/api/v1/creator/courses` | Required | List creator's draft and published courses |
| `POST` | `/api/v1/creator/courses` | Required | Create a new course draft |
| `GET` | `/api/v1/creator/courses/:id` | Required | Get full creator course with modules & lessons |
| `PATCH` | `/api/v1/creator/courses/:id` | Required | Update course metadata or pricing |
| `POST` | `/api/v1/creator/courses/:id/modules` | Required | Add a module to a course |
| `POST` | `/api/v1/creator/courses/modules/:moduleId/lessons` | Required | Add a lesson to a module |
| `POST` | `/api/v1/creator/courses/:id/publish` | Required | Publish course to Academy |
| `POST` | `/api/v1/payments/checkout` | Required | Demo course checkout (creates transaction & enrollment) |
| `GET` | `/api/v1/payments/transactions` | Required | List user's transactions |

## 5. Communities, Chat, Notifications & Uploads
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/communities` | Optional | List/filter communities |
| `POST` | `/api/v1/communities` | Required | Create a learning community |
| `GET` | `/api/v1/communities/:slug` | Required | Community details, posts, events, members |
| `POST` | `/api/v1/communities/:id/join` | Required | Join or request to join a community |
| `DELETE` | `/api/v1/communities/:id/leave` | Required | Leave a community |
| `POST` | `/api/v1/communities/:id/posts` | Required | Create a discussion or resource post |
| `POST` | `/api/v1/communities/posts/:postId/comments` | Required | Comment on a post |
| `POST` | `/api/v1/communities/posts/:postId/like` | Required | Toggle like on a post |
| `POST` | `/api/v1/communities/events/:eventId/rsvp` | Required | RSVP to a community event |
| `GET` | `/api/v1/conversations` | Required | List user conversations |
| `POST` | `/api/v1/conversations` | Required | Get or create a 1-on-1 conversation |
| `GET` | `/api/v1/conversations/:id/messages` | Required | List messages in a conversation |
| `POST` | `/api/v1/conversations/:id/messages` | Required | Send a message via REST |
| `GET` | `/api/v1/notifications` | Required | List user notifications |
| `PATCH` | `/api/v1/notifications/:id/read` | Required | Mark a notification as read |
| `POST` | `/api/v1/notifications/read-all` | Required | Mark all notifications as read |
| `POST` | `/api/v1/uploads/signed-url` | Required | Generate a signed Supabase Storage upload URL |

## 6. Administration (`requireAdmin`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/admin/overview` | Admin | Platform KPIs, pending moderation, recent audit logs |
| `GET` | `/api/v1/admin/users` | Admin | List platform users |
| `PATCH` | `/api/v1/admin/users/:id/status` | Admin | Activate or suspend a user account |
| `GET` | `/api/v1/admin/moderation` | Admin | List moderation reports |
| `PATCH` | `/api/v1/admin/moderation/:id` | Admin | Resolve or dismiss a moderation report |
| `GET` | `/api/v1/admin/transactions` | Admin | List all platform transactions |
| `GET` | `/api/v1/admin/transactions/export` | Admin | Export transactions as CSV |
