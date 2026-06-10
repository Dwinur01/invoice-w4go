/**
 * Test Suite: Auth Endpoints
 * Covers: POST /api/auth/register, POST /api/auth/login,
 *         GET /api/auth/profile, PUT /api/auth/profile,
 *         GET /api/auth/system-status
 */
const request = require('supertest');
const app = require('./testApp');

describe('🔐 Auth Endpoints', () => {
  let authToken = '';
  const testUser = {
    name: 'Test User',
    email: 'testuser@web4go.id',
    password: 'testpass123',
    confirmPassword: 'testpass123'
  };

  // ─────────────────────────────────────────────
  // POST /api/auth/register
  // ─────────────────────────────────────────────
  describe('POST /api/auth/register', () => {
    it('should register a new user and return token', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe(testUser.email);
      expect(res.body.user.name).toBe(testUser.name);
      // Password should NEVER be returned in response
      expect(res.body.user.password).toBeUndefined();
    });

    it('should reject registration with password shorter than 8 characters', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Short', email: 'short@test.com', password: 'abc1', confirmPassword: 'abc1' });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/8 karakter/i);
    });

    it('should reject registration with password containing no numbers', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'NoNum', email: 'nonum@test.com', password: 'passwordonly', confirmPassword: 'passwordonly' });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/huruf dan angka/i);
    });

    it('should reject registration with mismatched passwords', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Mismatch', email: 'mismatch@test.com', password: 'password123', confirmPassword: 'different456' });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/cocok/i);
    });

    it('should reject duplicate email registration', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser); // Same email as the first test

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/sudah terdaftar/i);
    });

    it('should reject registration with missing required fields', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'noname@test.com', password: 'pass123', confirmPassword: 'pass123' });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  // ─────────────────────────────────────────────
  // POST /api/auth/login
  // ─────────────────────────────────────────────
  describe('POST /api/auth/login', () => {
    it('should login with correct credentials and return token', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: testUser.email, password: testUser.password });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe(testUser.email);

      // Save token for subsequent tests
      authToken = res.body.token;
    });

    it('should reject login with wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: testUser.email, password: 'wrongpassword999' });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject login with non-existent email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@nonexistent.com', password: 'pass123' });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject login with missing credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: testUser.email });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  // ─────────────────────────────────────────────
  // GET /api/auth/profile
  // ─────────────────────────────────────────────
  describe('GET /api/auth/profile', () => {
    it('should return profile with valid token', async () => {
      const res = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe(testUser.email);
    });

    it('should reject access without token', async () => {
      const res = await request(app).get('/api/auth/profile');

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject access with invalid/malformed token', async () => {
      const res = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer thisIsNotAValidToken.abc.def');

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  // ─────────────────────────────────────────────
  // PUT /api/auth/profile — Update Nama
  // ─────────────────────────────────────────────
  describe('PUT /api/auth/profile — update name', () => {
    it('should update user name successfully', async () => {
      const res = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Updated Test User' });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.name).toBe('Updated Test User');
    });

    it('should reject update without any data', async () => {
      const res = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send({});

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject without authentication', async () => {
      const res = await request(app)
        .put('/api/auth/profile')
        .send({ name: 'Hacker' });

      expect(res.statusCode).toBe(401);
    });
  });

  // ─────────────────────────────────────────────
  // PUT /api/auth/profile — Ubah Password
  // ─────────────────────────────────────────────
  describe('PUT /api/auth/profile — change password', () => {
    it('should reject password change with wrong current password', async () => {
      const res = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          currentPassword: 'wrongOldPassword',
          newPassword: 'newpass456',
          confirmNewPassword: 'newpass456'
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/password lama tidak cocok/i);
    });

    it('should reject password change with weak new password (no number)', async () => {
      const res = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          currentPassword: testUser.password,
          newPassword: 'onlyletters',
          confirmNewPassword: 'onlyletters'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject password change when new passwords do not match', async () => {
      const res = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          currentPassword: testUser.password,
          newPassword: 'newpass456',
          confirmNewPassword: 'different789'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should successfully change password with correct data', async () => {
      const res = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          currentPassword: testUser.password,
          newPassword: 'newSecurePass789',
          confirmNewPassword: 'newSecurePass789'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toMatch(/berhasil/i);
    });
  });

  // ─────────────────────────────────────────────
  // GET /api/auth/system-status
  // ─────────────────────────────────────────────
  describe('GET /api/auth/system-status', () => {
    it('should return system status for all 3 integrations', async () => {
      const res = await request(app)
        .get('/api/auth/system-status')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.status).toBeDefined();
      expect(res.body.status.gemini).toBeDefined();
      expect(res.body.status.blockchain).toBeDefined();
      expect(res.body.status.smtp).toBeDefined();
    });

    it('should indicate mock mode when API keys are not configured', async () => {
      // In test environment, env vars are not set
      const res = await request(app)
        .get('/api/auth/system-status')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.body.status.gemini.configured).toBe(false);
      expect(res.body.status.blockchain.configured).toBe(false);
    });

    it('should reject without authentication', async () => {
      const res = await request(app).get('/api/auth/system-status');
      expect(res.statusCode).toBe(401);
    });
  });
});
