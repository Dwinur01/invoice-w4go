/**
 * Test Suite: Client Endpoints
 * Covers: GET /api/clients, POST /api/clients,
 *         GET /api/clients/:id, PUT /api/clients/:id,
 *         DELETE /api/clients/:id
 */
const request = require('supertest');
const app = require('./testApp');

describe('👥 Client Endpoints', () => {
  let authToken = '';
  let clientId = null;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Client Tester',
        email: 'client.tester@web4go.id',
        password: 'clienttest99',
        confirmPassword: 'clienttest99'
      });
    authToken = res.body.token;
  });

  // ─────────────────────────────────────────────
  // POST /api/clients
  // ─────────────────────────────────────────────
  describe('POST /api/clients', () => {
    it('should create a new client successfully', async () => {
      const res = await request(app)
        .post('/api/clients')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          companyName: 'PT Maju Bersama',
          picName: 'Andi Setiawan',
          email: 'andi@majubersama.com',
          phone: '082134567890',
          address: 'Jl. Sudirman No. 10, Jakarta'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.client.companyName).toBe('PT Maju Bersama');
      expect(res.body.client.picName).toBe('Andi Setiawan');

      clientId = res.body.client.id;
    });

    it('should reject client creation with missing required fields', async () => {
      const res = await request(app)
        .post('/api/clients')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ companyName: 'Missing PIC and Email' });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/picName.*email|email.*picName|wajib/i);
    });

    it('should reject without authentication', async () => {
      const res = await request(app).post('/api/clients').send({
        companyName: 'PT Unauthorized',
        picName: 'Someone',
        email: 'test@unauthorized.com'
      });
      expect(res.statusCode).toBe(401);
    });
  });

  // ─────────────────────────────────────────────
  // GET /api/clients
  // ─────────────────────────────────────────────
  describe('GET /api/clients', () => {
    it('should return list of clients for authenticated user', async () => {
      const res = await request(app)
        .get('/api/clients')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.clients)).toBe(true);
      expect(res.body.clients.length).toBeGreaterThanOrEqual(1);
    });

    it('should reject without authentication', async () => {
      const res = await request(app).get('/api/clients');
      expect(res.statusCode).toBe(401);
    });
  });

  // ─────────────────────────────────────────────
  // GET /api/clients/:id
  // ─────────────────────────────────────────────
  describe('GET /api/clients/:id', () => {
    it('should return client detail with associated invoices array', async () => {
      const res = await request(app)
        .get(`/api/clients/${clientId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.client.id).toBe(clientId);
      expect(Array.isArray(res.body.client.invoices)).toBe(true);
    });

    it('should return 404 for non-existent client', async () => {
      const res = await request(app)
        .get('/api/clients/99999')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  // ─────────────────────────────────────────────
  // PUT /api/clients/:id
  // ─────────────────────────────────────────────
  describe('PUT /api/clients/:id', () => {
    it('should update client data successfully', async () => {
      const res = await request(app)
        .put(`/api/clients/${clientId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ picName: 'Andi Updated', phone: '089999999999' });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.client.picName).toBe('Andi Updated');
    });

    it('should return 404 for non-existent client', async () => {
      const res = await request(app)
        .put('/api/clients/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ picName: 'Nobody' });

      expect(res.statusCode).toBe(404);
    });
  });

  // ─────────────────────────────────────────────
  // DELETE /api/clients/:id
  // ─────────────────────────────────────────────
  describe('DELETE /api/clients/:id', () => {
    it('should successfully delete a client with no invoices', async () => {
      // Create a fresh client with no invoices
      const createRes = await request(app)
        .post('/api/clients')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          companyName: 'PT Temporary Delete',
          picName: 'Temp PIC',
          email: 'temp@delete.com'
        });

      const tempId = createRes.body.client.id;

      const deleteRes = await request(app)
        .delete(`/api/clients/${tempId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(deleteRes.statusCode).toBe(200);
      expect(deleteRes.body.success).toBe(true);
      expect(deleteRes.body.message).toMatch(/berhasil dihapus/i);
    });

    it('should return 404 when deleting non-existent client', async () => {
      const res = await request(app)
        .delete('/api/clients/99999')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.statusCode).toBe(404);
    });
  });
});

// ─────────────────────────────────────────────
// Analytics Endpoints (quick smoke test)
// ─────────────────────────────────────────────
describe('📊 Analytics Endpoints', () => {
  let authToken = '';

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Analytics Tester',
        email: 'analytics.tester@web4go.id',
        password: 'analytics99',
        confirmPassword: 'analytics99'
      });
    authToken = res.body.token;
  });

  it('GET /api/analytics/summary — should return 7 financial metrics', async () => {
    const res = await request(app)
      .get('/api/analytics/summary')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    const s = res.body.summary;
    expect(s.totalInvoices).toBeDefined();
    expect(s.paidInvoicesCount).toBeDefined();
    expect(s.sentInvoicesCount).toBeDefined();
    expect(s.overdueInvoicesCount).toBeDefined();
    expect(s.paidAmount).toBeDefined();
    expect(s.pendingAmount).toBeDefined();
    expect(s.overdueAmount).toBeDefined();
  });

  it('GET /api/analytics/revenue — should return 6 months of revenue data', async () => {
    const res = await request(app)
      .get('/api/analytics/revenue')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.monthlyRevenue)).toBe(true);
    expect(res.body.monthlyRevenue).toHaveLength(6);
    // Each entry should have month and total
    res.body.monthlyRevenue.forEach(entry => {
      expect(entry.month).toBeDefined();
      expect(typeof entry.total).toBe('number');
    });
  });

  it('should reject analytics without authentication', async () => {
    const res = await request(app).get('/api/analytics/summary');
    expect(res.statusCode).toBe(401);
  });
});
