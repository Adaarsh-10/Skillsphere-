import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { meRouter } from './routes/me.routes.js';
import { skillsRouter } from './routes/skills.routes.js';
import { matchesRouter } from './routes/matches.routes.js';
import { exchangesRouter } from './routes/exchanges.routes.js';
import { sessionsRouter } from './routes/sessions.routes.js';
import { coursesRouter, creatorCoursesRouter } from './routes/courses.routes.js';
import { paymentsRouter } from './routes/payments.routes.js';
import { communitiesRouter } from './routes/communities.routes.js';
import { messagesRouter } from './routes/messages.routes.js';
import { notificationsRouter } from './routes/notifications.routes.js';
import { uploadsRouter } from './routes/uploads.routes.js';
import { adminRouter } from './routes/admin.routes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      max: 240,
      standardHeaders: true,
      legacyHeaders: false
    })
  );

  app.get('/', (req, res) => {
    const safeFrontendUrl = env.corsOrigin
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

    if (req.accepts(['json', 'html']) === 'html') {
      res.type('html').send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>SkillSphere API</title>
    <style>
      body { font-family: system-ui, sans-serif; background: #0b1020; color: #e2e8f0; display: grid; place-items: center; min-height: 100vh; margin: 0; }
      main { max-width: 520px; padding: 2rem; border-radius: 16px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); }
      a { color: #38bdf8; }
      code { background: rgba(255,255,255,0.1); padding: 0.15rem 0.4rem; border-radius: 4px; }
    </style>
  </head>
  <body>
    <main>
      <h1>SkillSphere API is running</h1>
      <p>Port <code>${env.port}</code> serves the backend API (<code>/api/v1/*</code>) and Socket.io.</p>
      <p>Open the web app at <a href="${safeFrontendUrl}">${safeFrontendUrl}</a> (start it with <code>npm run dev:frontend</code> or <code>npm run dev</code>).</p>
      <p>Health check: <a href="/api/v1/health">/api/v1/health</a></p>
    </main>
  </body>
</html>`);
      return;
    }

    res.json({
      data: {
        status: 'ok',
        service: 'skillsphere-api',
        health: '/api/v1/health',
        frontendUrl: env.corsOrigin
      }
    });
  });

  app.get('/api/v1/health', (_req, res) => {
    res.json({ data: { status: 'ok', service: 'skillsphere-api' } });
  });

  app.use('/api/v1', meRouter);
  app.use('/api/v1/skills', skillsRouter);
  app.use('/api/v1/matches', matchesRouter);
  app.use('/api/v1/exchanges', exchangesRouter);
  app.use('/api/v1/sessions', sessionsRouter);
  app.use('/api/v1/courses', coursesRouter);
  app.use('/api/v1/creator/courses', creatorCoursesRouter);
  app.use('/api/v1/payments', paymentsRouter);
  app.use('/api/v1/communities', communitiesRouter);
  app.use('/api/v1/conversations', messagesRouter);
  app.use('/api/v1/notifications', notificationsRouter);
  app.use('/api/v1/uploads', uploadsRouter);
  app.use('/api/v1/admin', adminRouter);

  app.use(errorHandler);
  return app;
}
