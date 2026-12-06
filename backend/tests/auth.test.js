const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_jest';

jest.mock('../src/models/User');

const User = require('../src/models/User');
const app = require('../src/app');

describe('Authentication API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('1. Successful user registration returns 201 and JWT token', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: 'user-1',
      name: 'Elena Rostova',
      email: 'elena@codeatlas.dev',
      toJSON() {
        return { _id: this._id, name: this.name, email: this.email };
      },
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Elena Rostova',
      email: 'elena@codeatlas.dev',
      password: 'Password123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe('elena@codeatlas.dev');
  });

  test('2. Duplicate email registration is rejected with 409', async () => {
    User.findOne.mockResolvedValue({ _id: 'user-1', email: 'elena@codeatlas.dev' });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Elena Rostova',
      email: 'elena@codeatlas.dev',
      password: 'Password123!',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('3. Login succeeds with valid credentials', async () => {
    const hash = await bcrypt.hash('Password123!', 10);
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'user-1',
        name: 'Elena Rostova',
        email: 'elena@codeatlas.dev',
        passwordHash: hash,
        toJSON() {
          return { _id: this._id, name: this.name, email: this.email };
        },
      }),
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'elena@codeatlas.dev',
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
  });

  test('4. Login fails with an incorrect password (401)', async () => {
    const hash = await bcrypt.hash('CorrectPass123!', 10);
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'user-1',
        email: 'elena@codeatlas.dev',
        passwordHash: hash,
      }),
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'elena@codeatlas.dev',
      password: 'WrongPassword!',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('5. Protected routes reject unauthenticated requests (401)', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/auth/me and PUT /api/auth/me work for authenticated user', async () => {
    const token = jwt.sign({ sub: 'user-1' }, process.env.JWT_SECRET);
    const mockUser = { _id: 'user-1', name: 'Elena Rostova', email: 'elena@codeatlas.dev' };
    User.findById.mockResolvedValue(mockUser);
    User.findOne.mockResolvedValue(null);
    User.findByIdAndUpdate.mockResolvedValue({
      ...mockUser,
      name: 'Elena R.',
    });

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('elena@codeatlas.dev');

    const updateRes = await request(app)
      .put('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Elena R.' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.user.name).toBe('Elena R.');
  });
});
