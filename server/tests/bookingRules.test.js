const { after, before, describe, it, mock } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-for-unit-tests';

const { app } = require('../server');
const User = require('../models/User');
const Service = require('../models/Service');
const Availability = require('../models/Availability');
const Appointment = require('../models/Appointment');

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

const getFutureDateString = (daysAhead = 7) => {
  const date = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
};

describe('Appointment booking rules and ownership checks', () => {
  const customerAId = new mongoose.Types.ObjectId();
  const customerBId = new mongoose.Types.ObjectId();
  const serviceId = new mongoose.Types.ObjectId();

  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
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

  it('rejects booking in the past and outside working hours', async () => {
    const tokenA = jwt.sign(
      { sub: customerAId.toString(), role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
    );

    mock.method(User, 'findById', () => ({
      select: async () => ({
        _id: customerAId,
        name: 'Alice',
        email: 'alice@example.com',
        role: 'customer',
      }),
    }));
    mock.method(Service, 'findById', async () => ({
      _id: serviceId,
      name: 'Consultation',
      duration: 60,
      price: 50,
      isActive: true,
    }));
    mock.method(Availability, 'findOne', async () => ({
      dayOfWeek: 1,
      startTime: '09:00',
      endTime: '17:00',
      isAvailable: true,
    }));

    const pastRes = await request('/api/appointments', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({
        serviceId: serviceId.toString(),
        appointmentDate: '2020-01-15',
        startTime: '10:00',
      }),
    });
    assert.equal(pastRes.status, 400);

    const afterHoursRes = await request('/api/appointments', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({
        serviceId: serviceId.toString(),
        appointmentDate: getFutureDateString(5),
        startTime: '16:30',
      }),
    });
    assert.equal(afterHoursRes.status, 400);

    mock.restoreAll();
  });

  it('rejects overlapping double bookings with 409 Conflict', async () => {
    const tokenA = jwt.sign(
      { sub: customerAId.toString(), role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
    );

    mock.method(User, 'findById', () => ({
      select: async () => ({
        _id: customerAId,
        name: 'Alice',
        email: 'alice@example.com',
        role: 'customer',
      }),
    }));
    mock.method(Service, 'findById', async () => ({
      _id: serviceId,
      name: 'Consultation',
      duration: 60,
      price: 50,
      isActive: true,
    }));
    mock.method(Availability, 'findOne', async () => ({
      dayOfWeek: 1,
      startTime: '09:00',
      endTime: '17:00',
      isAvailable: true,
    }));
    mock.method(Appointment, 'findOne', () => ({
      sort: async () => ({
        _id: new mongoose.Types.ObjectId(),
        startMinutes: 600,
        endMinutes: 660,
      }),
    }));

    const conflictRes = await request('/api/appointments', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({
        serviceId: serviceId.toString(),
        appointmentDate: getFutureDateString(5),
        startTime: '10:30',
      }),
    });
    assert.equal(conflictRes.status, 409);

    mock.restoreAll();
  });

  it('prevents a customer from cancelling another customer appointment', async () => {
    const tokenB = jwt.sign(
      { sub: customerBId.toString(), role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
    );

    mock.method(User, 'findById', () => ({
      select: async () => ({
        _id: customerBId,
        name: 'Bob',
        email: 'bob@example.com',
        role: 'customer',
      }),
    }));
    mock.method(Appointment, 'findById', async () => ({
      _id: new mongoose.Types.ObjectId(),
      customerId: customerAId,
      status: 'confirmed',
    }));

    const cancelRes = await request(
      `/api/appointments/${new mongoose.Types.ObjectId()}/cancel`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${tokenB}` },
      },
    );
    assert.equal(cancelRes.status, 403);

    mock.restoreAll();
  });
});
