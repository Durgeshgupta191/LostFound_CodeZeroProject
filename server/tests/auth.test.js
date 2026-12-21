import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('authentication API validation', () => {
  it('serves the API health check', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('rejects invalid registration details before accessing the database', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: 'short',
    });
    expect(response.status).toBe(400);
    expect(response.body.errors).toEqual(expect.arrayContaining([
      expect.objectContaining({ field: 'name' }),
      expect.objectContaining({ field: 'email' }),
      expect.objectContaining({ field: 'password' }),
    ]));
  });

  it('requires a bearer token for the profile endpoint', async () => {
    const response = await request(app).get('/api/auth/me');
    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/sign in/i);
  });

  it('requires authentication before accepting a new report', async () => {
    const response = await request(app).post('/api/reports').send({});
    expect(response.status).toBe(401);
  });

  it('returns a client error for malformed report IDs', async () => {
    const response = await request(app).get('/api/reports/not-an-id');
    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/ID is invalid/i);
  });
});
