import request from 'supertest';
import app from '../src/index.js';
import mongoose from 'mongoose';

// Mock the requireAuth middleware to skip authentication during tests
jest.mock('../src/middleware/auth.js', () => ({
  requireAuth: (req, _res, next) => {
    req.user = { sub: 'mockUserId' }; // fake user
    next();
  },
}));

// Mock database models to avoid real DB access
jest.mock('../src/models/User.js', () => ({
  __esModule: true,
  default: { findById: jest.fn(() => ({ linkedAccounts: [{ provider: 'facebook', connected: true }] })) },
}));

jest.mock('../src/models/Post.js', () => ({
  __esModule: true,
  default: {
    countDocuments: jest.fn(() => 3),
    find: jest.fn(() => []),
    findById: jest.fn(() => ({ _id: 'mockPost', status: 'draft', save: jest.fn() })),
    findOne: jest.fn(() => ({ _id: 'mockPost', userId: 'mockUserId', status: 'draft' })),
    create: jest.fn((data) => ({ _id: 'newPost', ...data, save: jest.fn() })),
    deleteOne: jest.fn(),
  },
}));

jest.mock('../src/models/Message.js', () => ({
  __esModule: true,
  default: {
    countDocuments: jest.fn(() => 5),
    find: jest.fn(() => []),
    create: jest.fn((data) => ({ _id: 'msg1', ...data })),
    deleteMany: jest.fn(),
  },
}));

afterAll(async () => {
  await mongoose.disconnect();
});

describe('✅ Backend API Route Tests (CI/CD)', () => {
  test('GET /api/accounts/status → should return mock account status', async () => {
    const res = await request(app).get('/api/accounts/status');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('status');
  });

  test('GET /api/accounts/summary → should return computed summary', async () => {
    const res = await request(app).get('/api/accounts/summary');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('totals');
  });

  test('POST /api/posts → should create a new post', async () => {
    const res = await request(app)
      .post('/api/posts')
      .send({ content: 'New test post', mode: 'now' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('ok', true);
  });

  test('GET /api/engagement/summary → should return engagement data', async () => {
    const res = await request(app).get('/api/engagement/summary');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('providers');
  });

  test('GET /api/reports/analytics → should return analytics summary', async () => {
    const res = await request(app).get('/api/reports/analytics');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('providers');
  });

  test('GET /api/reports/export/csv → should return CSV report', async () => {
    const res = await request(app).get('/api/reports/export/csv');
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
  });

  test('GET /api/reports/export/pdf → should return PDF report', async () => {
    const res = await request(app).get('/api/reports/export/pdf');
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('application/pdf');
  });
});
