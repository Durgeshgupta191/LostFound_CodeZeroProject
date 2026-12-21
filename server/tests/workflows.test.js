import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';

let mongo;

const signup = async (name, email) => {
  const response = await request(app).post('/api/auth/register').send({ name, email, password: 'secure-pass-123' });
  expect(response.status).toBe(201);
  return response.body;
};

const reportInput = (overrides = {}) => ({
  itemName: 'Black wireless headphones',
  reportType: 'found',
  category: 'Electronics',
  description: 'Black wireless headphones in a hard charging case with a small silver mark.',
  color: 'Black',
  location: 'North Library, second floor',
  date: new Date().toISOString(),
  imageUrl: '',
  ...overrides,
});

const auth = (token) => ({ Authorization: `Bearer ${token}` });

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough';
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
});

afterEach(async () => {
  await Promise.all(Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('LostLink API workflows', () => {
  it('registers, rejects duplicate email, and logs in without returning a password hash', async () => {
    const first = await signup('Alex Morgan', 'alex@example.test');
    expect(first.user).toEqual({ id: expect.any(String), name: 'Alex Morgan', email: 'alex@example.test' });
    expect(first).not.toHaveProperty('user.password');

    const duplicate = await request(app).post('/api/auth/register').send({
      name: 'Another Alex', email: 'alex@example.test', password: 'secure-pass-123',
    });
    expect(duplicate.status).toBe(409);

    const login = await request(app).post('/api/auth/login').send({
      email: 'alex@example.test', password: 'secure-pass-123',
    });
    expect(login.status).toBe(200);
    expect(login.body.token).toBeTruthy();
  });

  it('creates, searches, filters, edits, and deletes owned reports', async () => {
    const owner = await signup('Alex Morgan', 'alex@example.test');
    const create = await request(app).post('/api/reports').set(auth(owner.token)).send(reportInput());
    expect(create.status).toBe(201);
    const reportId = create.body.report._id;

    const search = await request(app).get('/api/reports?search=headphones&category=Electronics&reportType=found');
    expect(search.status).toBe(200);
    expect(search.body.pagination.total).toBe(1);

    const update = await request(app).put(`/api/reports/${reportId}`).set(auth(owner.token))
      .send(reportInput({ itemName: 'Updated headphones' }));
    expect(update.status).toBe(200);
    expect(update.body.report.itemName).toBe('Updated headphones');

    const remove = await request(app).delete(`/api/reports/${reportId}`).set(auth(owner.token));
    expect(remove.status).toBe(204);
  });

  it('blocks another user from editing or deleting a report', async () => {
    const owner = await signup('Owner Name', 'owner@example.test');
    const stranger = await signup('Other Person', 'other@example.test');
    const { body } = await request(app).post('/api/reports').set(auth(owner.token)).send(reportInput());

    const update = await request(app).put(`/api/reports/${body.report._id}`).set(auth(stranger.token))
      .send(reportInput({ itemName: 'Unauthorized edit' }));
    expect(update.status).toBe(403);
    const remove = await request(app).delete(`/api/reports/${body.report._id}`).set(auth(stranger.token));
    expect(remove.status).toBe(403);
  });

  it('submits a claim and lets only the report owner approve it and resolve the item', async () => {
    const owner = await signup('Finder Name', 'finder@example.test');
    const claimant = await signup('Item Owner', 'claimant@example.test');
    const { body: reportBody } = await request(app).post('/api/reports').set(auth(owner.token)).send(reportInput());
    const claimResponse = await request(app).post(`/api/claims/reports/${reportBody.report._id}`)
      .set(auth(claimant.token)).send({ verificationDescription: 'I can identify the unique silver scratch on the case.' });
    expect(claimResponse.status).toBe(201);

    const unauthorized = await request(app).patch(`/api/claims/${claimResponse.body.claim._id}/review`)
      .set(auth(claimant.token)).send({ status: 'approved' });
    expect(unauthorized.status).toBe(403);

    const approve = await request(app).patch(`/api/claims/${claimResponse.body.claim._id}/review`)
      .set(auth(owner.token)).send({ status: 'approved' });
    expect(approve.status).toBe(200);
    expect(approve.body.claim.status).toBe('approved');
    const report = await request(app).get(`/api/reports/${reportBody.report._id}`);
    expect(report.body.report.status).toBe('resolved');
  });

  it('rejects invalid claim details and prevents an owner claiming their own found item', async () => {
    const owner = await signup('Owner Name', 'owner@example.test');
    const { body } = await request(app).post('/api/reports').set(auth(owner.token)).send(reportInput());
    const selfClaim = await request(app).post(`/api/claims/reports/${body.report._id}`).set(auth(owner.token))
      .send({ verificationDescription: 'I know this is mine, here are the details.' });
    expect(selfClaim.status).toBe(403);

    const invalidClaim = await request(app).post(`/api/claims/reports/${body.report._id}`)
      .set(auth((await signup('Claimant Name', 'claimant@example.test')).token))
      .send({ verificationDescription: 'Mine.' });
    expect(invalidClaim.status).toBe(400);
  });

  it('allows the report owner to reject a claim without closing the report', async () => {
    const owner = await signup('Finder Name', 'finder@example.test');
    const claimant = await signup('Item Owner', 'claimant@example.test');
    const { body: reportBody } = await request(app).post('/api/reports').set(auth(owner.token)).send(reportInput());
    const { body: claimBody } = await request(app).post(`/api/claims/reports/${reportBody.report._id}`)
      .set(auth(claimant.token)).send({ verificationDescription: 'The case has a red sticker near the charging port.' });

    const reject = await request(app).patch(`/api/claims/${claimBody.claim._id}/review`)
      .set(auth(owner.token)).send({ status: 'rejected' });
    expect(reject.status).toBe(200);
    expect(reject.body.claim.status).toBe('rejected');
    const report = await request(app).get(`/api/reports/${reportBody.report._id}`);
    expect(report.body.report.status).toBe('open');
  });

  it('resolves owned reports and calculates dashboard statistics from stored reports', async () => {
    const owner = await signup('Alex Morgan', 'alex@example.test');
    const lost = await request(app).post('/api/reports').set(auth(owner.token)).send(reportInput({ reportType: 'lost' }));
    await request(app).post('/api/reports').set(auth(owner.token)).send(reportInput({
      itemName: 'Matching headphones', reportType: 'found', location: 'North Library second floor',
    }));

    const dashboard = await request(app).get('/api/reports/stats').set(auth(owner.token));
    expect(dashboard.body.stats).toMatchObject({ lostItems: 1, foundItems: 1, possibleMatches: 1, recoveredItems: 0 });

    const resolve = await request(app).patch(`/api/reports/${lost.body.report._id}/resolve`).set(auth(owner.token));
    expect(resolve.status).toBe(200);
    expect(resolve.body.report.status).toBe('resolved');
  });
});
