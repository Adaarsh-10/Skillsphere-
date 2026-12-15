# SkillSphere — Setup & Development Guide

## 1. Prerequisites
- **Node.js** `>= 20.0.0` (tested on `v22.19.0`)
- **npm** `>= 10.0.0` (tested on `10.9.3`)
- **Supabase** account and project
- **Git**

## 2. Installation
```bash
git clone https://github.com/Adaarsh-10/Skillsphere-.git
cd Skillsphere-
npm install
npm run build --workspace=packages/shared
```

## 3. Environment Configuration
Create `backend/.env` from `backend/.env.example` and `frontend/.env` from `frontend/.env.example`.

- **Backend (`backend/.env`):**
  - `PORT=4000`
  - `CORS_ORIGIN=http://localhost:5173`
  - `SUPABASE_URL` — Your Supabase Project URL
  - `SUPABASE_ANON_KEY` — Your Supabase `anon` key
  - `SUPABASE_SERVICE_ROLE_KEY` — Optional; required for cross-user notifications and full admin operations

- **Frontend (`frontend/.env`):**
  - `VITE_API_URL=http://localhost:4000/api/v1`
  - `VITE_SOCKET_URL=http://localhost:4000`
  - `VITE_SUPABASE_URL` — Your Supabase Project URL
  - `VITE_SUPABASE_PUBLISHABLE_KEY` — Your Supabase publishable/anon key

## 4. Database Setup (Supabase)
In your Supabase project's **SQL Editor**, run the migration scripts in order:
1. `supabase/migrations/0001_extensions_and_core_identity.sql`
2. `supabase/migrations/0002_exchange_and_sessions.sql`
3. `supabase/migrations/0003_academy_and_transactions.sql`
4. `supabase/migrations/0004_communities_chat_notifications_admin.sql`
5. `supabase/migrations/0005_storage_buckets_and_policies.sql`
6. `supabase/migrations/0006_rls_and_index_polish.sql`
7. `supabase/seed.sql` (optional demo data)

## 5. Running the Application
- **Both servers concurrently:** `npm run dev`
- **Backend only (`http://localhost:4000`):** `npm run dev:backend`
- **Frontend only (`http://localhost:5173`):** `npm run dev:frontend`

## 6. Verification & Troubleshooting
- Run typechecks: `npm run check`
- Run tests: `npm run test`
- Build all workspaces: `npm run build`
- **Common Issues:**
  - *`Cannot GET /` on port `4000`*: Port `4000` is the Express API; open `http://localhost:5173` for the SkillSphere UI.
  - *`packages/shared` import errors*: Run `npm run build --workspace=packages/shared` first.
  - *Missing cross-user notifications*: Ensure `SUPABASE_SERVICE_ROLE_KEY` is set in `backend/.env`.
