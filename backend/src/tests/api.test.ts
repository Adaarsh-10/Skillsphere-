import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

describe('Express API Security & Health', () => {
  const app = createApp();

  it('GET / returns API status', async () => {
    const res = await request(app).get('/').set('Accept', 'application/json');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.service).toBe('skillsphere-api');

    const htmlRes = await request(app).get('/').set('Accept', 'text/html');
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.text).toContain('SkillSphere API is running');
  });

  it('GET /api/v1/health returns ok', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ok');
  });

  it('rejects unauthenticated requests to protected routes with 401', async () => {
    const resMe = await request(app).get('/api/v1/me');
    expect(resMe.status).toBe(401);

    const resMatches = await request(app).get('/api/v1/matches');
    expect(resMatches.status).toBe(401);

    const resAdmin = await request(app).get('/api/v1/admin/overview');
    expect(resAdmin.status).toBe(401);
  });
});
