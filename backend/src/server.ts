import http from 'node:http';
import { createApp } from './app.js';
import { env, hasServiceRoleKey } from './config/env.js';
import { initSocketServer } from './sockets/index.js';

const app = createApp();
const server = http.createServer(app);
initSocketServer(server);

server.listen(env.port, () => {
  console.log(`SkillSphere API + Socket.io listening on http://localhost:${env.port}`);
  if (!hasServiceRoleKey) {
    console.warn(
      '[SkillSphere] SUPABASE_SERVICE_ROLE_KEY is not set in backend/.env. Using user-scoped RLS mode; add service_role key for cross-user notifications and full admin operations.'
    );
  }
});
