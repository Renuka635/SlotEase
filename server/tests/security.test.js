const { after, before, describe, it, mock } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-for-unit-tests';

const { app } = require('../server');
const User = require('../models/User');

let server;
let baseUrl;

const request = async (path, options = {}) => {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
};

describe('API validation, authentication, and authorization', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    mock.restoreAll();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/health returns 200 ok', async () => {
    const res = await request('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.status, 'ok');
  });

  it('rejects unauthenticated access to protected routes', async () => {
    const protectedEndpoints = [
      ['GET', '/api/auth/profile'],
      ['GET', '/api/appointments/my'],
      ['GET', '/api/appointments'],
      ['POST', '/api/appointments'],
      ['GET', '/api/dashboard'],
      ['POST', '/api/services'],
      ['POST', '/api/availability'],
    ];

    for (const [method, path] of protectedEndpoints) {
      const res = await request(path, { method });
      assert.equal(res.status, 401, `${method} ${path} should return 401`);
    }
  });

  it('rejects invalid and expired JWT tokens', async () => {
    const expiredToken = jwt.sign(
      { sub: new mongoose.Types.ObjectId().toString(), role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '-10s' },
    );

    const expiredRes = await request('/api/auth/profile', {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    assert.equal(expiredRes.status, 401);

    const invalidRes = await request('/api/auth/profile', {
      headers: { Authorization: 'Bearer not.a.valid.jwt' },
    });
    assert.equal(invalidRes.status, 401);
  });

  it('enforces admin authorization and returns 403 for customers', async () => {
    const customerId = new mongoose.Types.ObjectId();
    const findByIdMock = mock.method(User, 'findById', () => ({
      select: async () => ({
        _id: customerId,
        name: 'Test Customer',
        email: 'customer@example.com',
        role: 'customer',
      }),
    }));

    try {
      const customerToken = jwt.sign(
        { sub: customerId.toString(), role: 'customer' },
        process.env.JWT_SECRET,
        { expiresIn: '1h' },
      );
      const authHeader = { Authorization: `Bearer ${customerToken}` };

      const profileRes = await request('/api/auth/profile', { headers: authHeader });
      assert.equal(profileRes.status, 200);
      assert.equal(profileRes.data.user.role, 'customer');

      const adminRoutes = [
        ['POST', '/api/services', { name: 'Haircut', duration: 30, price: 25 }],
        ['PUT', `/api/services/${new mongoose.Types.ObjectId()}`, { name: 'Updated' }],
        ['DELETE', `/api/services/${new mongoose.Types.ObjectId()}`],
        ['POST', '/api/availability', { dayOfWeek: 1, startTime: '09:00', endTime: '17:00' }],
        ['GET', '/api/appointments'],
        ['PATCH', `/api/appointments/${new mongoose.Types.ObjectId()}/status`, { status: 'completed' }],
        ['GET', '/api/dashboard'],
      ];

      for (const [method, path, body] of adminRoutes) {
        const res = await request(path, {
          method,
          headers: authHeader,
          body: body ? JSON.stringify(body) : undefined,
        });
        assert.equal(res.status, 403, `${method} ${path} should return 403 for customer`);
      }
    } finally {
      findByIdMock.mock.restore();
    }
  });

  it('validates registration payloads and never exposes password hashes', async () => {
    const shortPassword = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: '123',
      }),
    });
    assert.equal(shortPassword.status, 400);

    const invalidEmail = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Jane Doe',
        email: 'not-an-email',
        password: 'password123',
      }),
    });
    assert.equal(invalidEmail.status, 400);

    const findOneMock = mock.method(User, 'findOne', async () => null);
    const saveMock = mock.method(User.prototype, 'save', async function mockSave() {
      return this;
    });

    try {
      const validRegister = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Jane Doe',
          email: 'jane@example.com',
          password: 'password123',
          role: 'admin',
        }),
      });
      assert.equal(validRegister.status, 201);
      assert.equal(validRegister.data.user.role, 'customer');
      assert.equal(validRegister.data.user.password, undefined);
    } finally {
      findOneMock.mock.restore();
      saveMock.mock.restore();
    }
  });
});
