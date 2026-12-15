# SkillSphere — System Architecture

## 1. High-Level Architecture

```mermaid
flowchart LR
    Browser["Svelte 5 SPA (Vite :5173)"]
    API["Express REST API (/api/v1/* :4000)"]
    Socket["Socket.io Server (:4000)"]
    Matcher["Cosine Similarity Engine (@skillsphere/shared)"]
    SupaAuth["Supabase Auth (JWT)"]
    SupaDB["Supabase PostgreSQL (RLS)"]
    SupaStore["Supabase Storage"]

    Browser -->|"HTTPS REST + Bearer JWT"| API
    Browser <-->|"WebSocket + JWT Auth"| Socket
    Browser -->|"Auth & Session"| SupaAuth
    API -->|"Verify JWT"| SupaAuth
    Socket -->|"Verify Handshake JWT"| SupaAuth
    API -->|"Ranked Matches"| Matcher
    API -->|"SQL / PostgREST"| SupaDB
    Socket -->|"Persist Messages & Notifications"| SupaDB
    API -->|"Signed Upload URLs"| SupaStore
```

## 2. Frontend Architecture (`frontend/`)
- **SPA Routing:** Custom `RouterStore` (`frontend/src/lib/stores/router.svelte.ts`) using `history.pushState` and `popstate` with parameterized route matching in `App.svelte`.
- **State Management:** Svelte 5 rune singleton stores (`auth.svelte.ts`, `router.svelte.ts`, `socket.svelte.ts`, `toast.svelte.ts`).
- **API Client:** `apiRequest()` (`frontend/src/lib/services/apiClient.ts`) attaches the Supabase JWT from `supabase.auth.getSession()` and normalizes `{ data }` / `{ error }` responses.
- **UI System:** Tailwind CSS + `tokens.css` implementing the Stitch Cobalt & Bento design system (`PillNav`, `Stepper`, `AppShell`, `AdminShell`, `SurfaceCard`, `SkillMatchCard`, `CourseCard`, `CommunityCard`).

## 3. Backend Architecture (`backend/`)
- **Express App (`src/app.ts`):** Configures `helmet`, `cors`, `express.json` (`2mb` limit), `express-rate-limit` (240 req/min), `/api/v1/health`, 12 domain routers, and centralized `errorHandler`.
- **Authentication Middleware (`src/middleware/authenticate.ts`):** Validates Bearer JWT via `supabaseAnon.auth.getUser(token)`, rejects suspended accounts (`403`), and attaches `req.user` (`id`, `email`, `isAdmin`, `db`).
- **Database Access (`src/config/supabase.ts`):** Uses `supabaseAdmin` (when `SUPABASE_SERVICE_ROLE_KEY` is configured) or per-request user-scoped `createUserSupabaseClient(token)` enforcing PostgreSQL Row-Level Security (RLS).

## 4. Real-Time Messaging (`backend/src/sockets/index.ts`)
1. Client connects with `io(SOCKET_URL, { auth: { token } })`.
2. Server verifies JWT via `supabaseAnon.auth.getUser(token)` and joins the socket to personal room `user:<userId>`.
3. Server broadcasts `presence:list` and `presence:update` using an in-memory `onlineUsers` map.
4. Joining a conversation verifies membership in `conversation_participants` and joins `conv:<conversationId>`.
5. `message:send` inserts into `messages`, updates `conversations.last_message_at`, and emits `message:new` to `conv:<id>` and `user:<otherId>`.

## 5. Skill Matching Workflow
1. `matchService.ts` fetches candidate `profiles`, `user_offered_skills`, `user_wanted_skills`, and existing `exchange_requests`.
2. `computeBidirectionalMatch()` in `packages/shared/src/matching/cosine.ts` computes `userLearnsScore` and `partnerLearnsScore` via weighted Cosine Similarity.
3. Candidates are filtered, sorted (`best` or `active`), and returned with match tier and explanation metadata.
