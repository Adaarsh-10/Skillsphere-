# SkillSphere – Peer-to-Peer Skill Exchange and Learning Platform

**Learn. Teach. Exchange. Grow.**

SkillSphere is a full-stack peer-to-peer skill exchange, structured Academy learning, community collaboration, and real-time messaging platform built with **Svelte 5 + Vite + Tailwind CSS + TypeScript**, **Node.js + Express.js + Socket.io**, and **Supabase** (PostgreSQL, Authentication, Storage).

---

## 1. Project Overview

SkillSphere unifies peer-to-peer mentoring, structured online courses, and collaborative learning communities into a single platform. Users register once and can participate seamlessly as **learners**, **mentors**, and **course creators** from a single unified account—without being locked into a rigid role.

---

## 2. Problem Statement

Conventional online learning platforms often suffer from:
- **High paywalls & one-way consumption:** Learners pay high fees for passive video libraries with limited peer interaction.
- **Isolated learning:** Students lack structured ways to trade practical skills with peers who have complementary strengths.
- **Fragmented tooling:** Learners, mentors, and creators must juggle separate platforms for matching, scheduling, courses, communities, and chat.

---

## 3. Proposed Solution

SkillSphere solves these gaps by combining:
1. **Reciprocal Skill Matching:** Users list skills they can teach (with proficiency weights) and skills they want to learn (with priority weights). A bidirectional **Cosine Similarity** engine ranks mutually beneficial partners.
2. **Unified Account Capabilities:** Every member can exchange skills 1-on-1, enroll in Academy courses, publish their own courses in Creator Studio, and join learning communities.
3. **Integrated Real-Time Collaboration:** Built-in Socket.io chat, presence indicators, typing status, and live notifications keep exchanges and communities connected.

---

## 4. Key Features

### Implemented Features
- **Authentication & Onboarding:** Email/username login, multi-step `<Stepper>` registration, password recovery, and 4-step onboarding wizard via Supabase Auth.
- **Unified User Profiles & Skill Vectors:** Offered skills (`Beginner`–`Expert` weights) and wanted skills (`Low`–`High` priority weights), availability days, and learning format preferences.
- **Intelligent Partner Matching:** Bidirectional Cosine Similarity matching (`packages/shared/src/matching/cosine.ts` & `backend/src/matching/matchService.ts`) with compatibility scores, tiers, and human-readable explanations.
- **Peer-to-Peer Skill Exchange & Sessions:** Send/accept/reject/cancel exchange requests, schedule 1-on-1 sessions, track completion, and submit peer reviews.
- **SkillSphere Academy:** Course marketplace with search/filters, course details & syllabus, distraction-free course player (video, notes, quizzes, assignments), progress tracking, and **Course Creator Studio** (4-step `<Stepper>` builder).
- **Demo Course Checkout:** Course checkout flow recording transactions and enrollments (`POST /api/v1/payments/checkout`).
- **Learning Communities:** Public, private, and invite-only communities with 3-step `<Stepper>` creation, posts, comments, likes, and workshop event RSVPs.
- **Real-Time Messaging & Notifications:** Socket.io 1-on-1 chat with online presence, typing indicators, optimistic message deduplication, and live toast/feed notifications.
- **Admin Console:** Role-gated admin dashboard with KPIs, user suspension/activation, content moderation, and CSV transaction export.

### Planned / Future Enhancements
- Live third-party payment gateway integration (e.g., Stripe) to replace demo checkout.
- Native WebRTC video rooms for 1-on-1 mentoring sessions (currently uses configurable meeting links).

---

## 5. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Svelte 5 (`^5.20.2`), Vite (`^6.1.0`), Tailwind CSS (`^3.4.17`), TypeScript (`^5.7.3`) |
| **Backend** | Node.js, Express.js (`^4.21.2`), TypeScript (`^5.7.3`), Zod (`^3.24.2`), Helmet, CORS, Express Rate Limit |
| **Database & Auth** | Supabase (PostgreSQL 17 with Row-Level Security, Supabase Auth, Supabase Storage) |
| **Real-Time** | Socket.io (`^4.8.1`) & `socket.io-client` |
| **Matching Algorithm** | Bidirectional Cosine Similarity (`@skillsphere/shared`) |
| **Testing** | Vitest (`^3.0.5`), Supertest (`^7.0.0`), `@testing-library/svelte`, `svelte-check` |

---

## 6. Application Pages

SkillSphere implements **26 pages** across 8 modules (Public/Auth, Onboarding, Dashboard & Profile, Skill Exchange, SkillSphere Academy, Communities, Communication, and Administration).

See the full page-by-page breakdown in **[docs/APPLICATION_PAGES.md](docs/APPLICATION_PAGES.md)**.

---

## 7. Project Folder Structure

```text
SkillSphere/
├── backend/                  # Express REST API, Socket.io server & matching service
│   ├── src/
│   │   ├── config/           # Environment & Supabase client setup
│   │   ├── matching/         # Cosine Similarity partner ranking service
│   │   ├── middleware/       # JWT authentication, RBAC & error handling
│   │   ├── routes/           # 12 REST API route modules (/api/v1/*)
│   │   ├── sockets/          # Socket.io presence, chat & notification handlers
│   │   ├── tests/            # Vitest & Supertest API/algorithm tests
│   │   ├── app.ts            # Express app factory
│   │   └── server.ts         # HTTP + Socket.io entry point
│   ├── .env.example
│   └── package.json
├── frontend/                 # Svelte 5 + Vite + Tailwind CSS SPA
│   ├── src/
│   │   ├── lib/
│   │   │   ├── components/   # UI primitives (PillNav, Stepper, etc.), layout shells & cards
│   │   │   ├── services/     # apiClient & Supabase browser client
│   │   │   ├── stores/       # Svelte 5 rune stores (auth, router, socket, toast)
│   │   │   ├── styles/       # Design tokens, gradients & glassmorphism CSS
│   │   │   └── utils/        # Formatters & unit tests
│   │   ├── routes/           # 26 page components organized by domain module
│   │   ├── App.svelte        # Root router & auth/admin route guards
│   │   └── main.ts           # Vite mount entry
│   ├── .env.example
│   ├── index.html
│   ├── tailwind.config.ts
│   └── vite.config.ts
├── packages/shared/          # Shared TypeScript types, Zod schemas & Cosine Similarity math
├── supabase/
│   ├── migrations/           # PostgreSQL schema, RLS policies & storage buckets (0001–0006)
│   └── seed.sql              # Demo users, skills, courses & communities seed data
├── scripts/dev.mjs           # Cross-platform concurrent backend + frontend dev launcher
├── docs/                     # Detailed project, architecture, API, DB & setup documentation
├── DESIGN.md                 # Stitch design system tokens & component specifications
├── SCREEN_MAPPING.md         # Stitch screen-to-route mapping
├── .env.example              # Root environment template
├── .gitignore
├── package.json              # npm workspaces root scripts
└── tsconfig.base.json
```

---

## 8. Prerequisites

- **Node.js** v20+ (tested on Node `v22.19.0`)
- **npm** v10+ (tested on `npm@10.9.3`)
- **Supabase project** (PostgreSQL + Auth + Storage)
- **Git**

---

## 9. Installation and Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Adaarsh-10/Skillsphere-.git
   cd Skillsphere-
   ```

2. **Install workspace dependencies & build shared types:**
   ```bash
   npm install
   npm run build --workspace=packages/shared
   ```

3. **Configure environment variables:**
   Copy the `.env.example` templates to `backend/.env` and `frontend/.env`:
   - `backend/.env` (from `backend/.env.example`)
   - `frontend/.env` (from `frontend/.env.example`)

4. **Apply database migrations & seed data:**
   Run the SQL files in `supabase/migrations/0001` through `0006` and `supabase/seed.sql` in your Supabase SQL Editor (detailed in [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md)).

---

## 10. How to Run the Project

You can run both servers concurrently from the repository root, or in separate terminals:

**Option A — Concurrent (Root):**
```bash
npm run dev
```

**Option B — Separate Terminals:**
```bash
# Terminal 1 – Backend API + Socket.io (http://localhost:4000)
npm run dev:backend

# Terminal 2 – Frontend Vite Dev Server (http://localhost:5173)
npm run dev:frontend
```

**Verification Scripts:**
```bash
npm run check   # Svelte check + Backend TypeScript typecheck
npm run test    # Backend Vitest + Supertest & Frontend Vitest
npm run build   # Build shared, backend, and frontend
```

---

## 11. Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Backend HTTP & Socket.io port | `4000` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |
| `SUPABASE_URL` | Supabase project URL | `https://your-project-ref.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase anon/public JWT key | `your_supabase_anon_key_here` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (optional; enables cross-user notifications & full admin mode) | `your_service_role_key_here` |

### Frontend (`frontend/.env`)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Backend REST API base URL | `http://localhost:4000/api/v1` |
| `VITE_SOCKET_URL` | Backend Socket.io server URL | `http://localhost:4000` |
| `VITE_SUPABASE_URL` | Supabase project URL | `https://your-project-ref.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable/anon key | `your_supabase_publishable_key_here` |

---

## 12. API & Database Documentation

- **API Reference:** [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) — Documents all `/api/v1/*` endpoints, auth middleware, request validation, and Socket.io events.
- **Database Schema:** [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) — Documents all 26 PostgreSQL tables, relationships, RLS policies, and indexes.
- **System Architecture:** [docs/SYSTEM_ARCHITECTURE.md](docs/SYSTEM_ARCHITECTURE.md) — Frontend, backend, auth, Socket.io, and matching architecture with Mermaid diagrams.

---

## 13. Skill Matching Algorithm

SkillSphere computes **bidirectional Cosine Similarity** between two users' weighted skill vectors (`packages/shared/src/matching/cosine.ts`):
- **User Learns Score:** Cosine similarity between User A's *wanted* skill vector (weighted by priority: `Low=0.33`, `Medium=0.67`, `High=1.0`) and User B's *offered* skill vector (weighted by proficiency: `Beginner=0.25`, `Intermediate=0.5`, `Advanced=0.75`, `Expert=1.0`).
- **Partner Learns Score:** Cosine similarity between User B's *wanted* skill vector and User A's *offered* skill vector.
- **Composite Score & Tier:** Combines both directions (giving reciprocal matches a balanced score and classifying partners as *Strong Reciprocal Match*, *Good Reciprocal Match*, or *Partial Match*) with human-readable skill overlap explanations.

---

## 14. Additional Documentation

- [docs/PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md)
- [docs/FEATURES.md](docs/FEATURES.md)
- [docs/APPLICATION_PAGES.md](docs/APPLICATION_PAGES.md)
- [docs/SYSTEM_ARCHITECTURE.md](docs/SYSTEM_ARCHITECTURE.md)
- [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md)
- [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
- [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md)
- [DESIGN.md](DESIGN.md)
- [SCREEN_MAPPING.md](SCREEN_MAPPING.md)

---

## 15. Screenshots

Add verified application screenshots to a `screenshots/` folder (e.g., Landing Page, Dashboard, Find Partners, Academy Course Player, Real-Time Messages, Admin Console) and reference them here.

---

## 16. License

No license file has been selected yet. All rights reserved by the project author unless a license is added.
