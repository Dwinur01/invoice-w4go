/**
 * Test Suite: Invoice Endpoints
 * Covers: GET /api/invoices, POST /api/invoices,
 *         GET /api/invoices/:id, PUT /api/invoices/:id/status,
 *         DELETE /api/invoices/:id, GET /api/invoices/:id/pdf
 */
const request = require('supertest');
const app = require('./testApp');

describe('🧾 Invoice Endpoints', () => {
  let authToken = '';
  let clientId = null;
  let invoiceId = null;

  // Setup: register user, create client, get token
  beforeAll(async () => {
    // Register & login
    const regRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Invoice Tester',
        email: 'invoice.tester@web4go.id',
        password: 'test12345',
        confirmPassword: 'test12345'
      });
    authToken = regRes.body.token;

    // Create a test client
    const clientRes = await request(app)
      .post('/api/clients')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        companyName: 'PT Test Client',
        picName: 'Budi Test',
        email: 'budi@testclient.com',
        phone: '081234567890',
        address: 'Jakarta Pusat'
      });
    clientId = clientRes.body.client.id;
  });

  // ─────────────────────────────────────────────
  // POST /api/invoices
  // ─────────────────────────────────────────────
  describe('POST /api/invoices', () => {
    it('should create a new invoice in draft status', async () => {
      const today = new Date().toISOString().split('T')[0];
      const due = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      const res = await request(app)
        .post('/api/invoices')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          clientId,
          issueDate: today,
          dueDate: due,
          items: [
            { description: 'Web Development Service', quantity: 1, unitPrice: 5000000 },
            { description: 'Maintenance 3 Months', quantity: 3, unitPrice: 500000 }
          ],
          notes: 'Terima kasih'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.invoice).toBeDefined();
      expect(res.body.invoice.status).toBe('draft');
      expect(res.body.invoice.invoiceNumber).toMatch(/^INV-/);
      expect(res.body.invoice.items).toHaveLength(2);
      // subtotal = (1 * 5000000) + (3 * 500000) = 6500000
      // tax 11% = 715000, total = 7215000
      expect(parseFloat(res.body.invoice.subtotal)).toBeCloseTo(6500000, 0);
      expect(parseFloat(res.body.invoice.total)).toBeCloseTo(7215000, 0);

      invoiceId = res.body.invoice.id;
    });

    it('should reject invoice creation with missing required fields', async () => {
      const res = await request(app)
        .post('/api/invoices')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ clientId }); // missing dates and items

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject invoice creation for non-existent client', async () => {
      const today = new Date().toISOString().split('T')[0];
      const due = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      const res = await request(app)
        .post('/api/invoices')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          clientId: 99999, // Non-existent
          issueDate: today,
          dueDate: due,
          items: [{ description: 'Test', quantity: 1, unitPrice: 1000 }]
        });

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('should reject without authentication', async () => {
      const res = await request(app).post('/api/invoices').send({});
      expect(res.statusCode).toBe(401);
    });
  });

  // ─────────────────────────────────────────────
  // GET /api/invoices
  // ─────────────────────────────────────────────
  describe('GET /api/invoices', () => {
    it('should return list of invoices with pagination', async () => {
      const res = await request(app)
        .get('/api/invoices')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.invoices)).toBe(true);
      expect(res.body.total).toBeGreaterThanOrEqual(1);
      expect(res.body.page).toBeDefined();
      expect(res.body.totalPages).toBeDefined();
    });

    it('should filter invoices by status=draft', async () => {
      const res = await request(app)
        .get('/api/invoices?status=draft')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      // All returned invoices should be draft
      res.body.invoices.forEach(inv => {
        expect(inv.status).toBe('draft');
      });
    });

    it('should support pagination parameters', async () => {
      const res = await request(app)
        .get('/api/invoices?page=1&limit=5')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.invoices.length).toBeLessThanOrEqual(5);
    });

    it('should reject without authentication', async () => {
      const res = await request(app).get('/api/invoices');
      expect(res.statusCode).toBe(401);
    });
  });

  // ─────────────────────────────────────────────
  // GET /api/invoices/:id
  // ─────────────────────────────────────────────
  describe('GET /api/invoices/:id', () => {
    it('should return invoice detail with items and logs', async () => {
      const res = await request(app)
        .get(`/api/invoices/${invoiceId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.invoice.id).toBe(invoiceId);
      expect(Array.isArray(res.body.invoice.items)).toBe(true);
      expect(Array.isArray(res.body.invoice.logs)).toBe(true);
    });

    it('should return 404 for non-existent invoice', async () => {
      const res = await request(app)
        .get('/api/invoices/99999')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  // ─────────────────────────────────────────────
  // PUT /api/invoices/:id/status
  // ─────────────────────────────────────────────
  describe('PUT /api/invoices/:id/status', () => {
    it('should update invoice status from draft to sent', async () => {
      const res = await request(app)
        .put(`/api/invoices/${invoiceId}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'sent' });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.invoice.status).toBe('sent');
    });

    it('should reject invalid status value', async () => {
      const res = await request(app)
        .put(`/api/invoices/${invoiceId}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'invalid_status_xyz' });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should update status to paid and record paidAt timestamp', async () => {
      const res = await request(app)
        .put(`/api/invoices/${invoiceId}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'paid' });

      expect(res.statusCode).toBe(200);
      expect(res.body.invoice.status).toBe('paid');
      expect(res.body.invoice.paidAt).toBeDefined();
      expect(res.body.invoice.paidAt).not.toBeNull();
    });

    it('should reject status change after invoice is paid (final state)', async () => {
      const res = await request(app)
        .put(`/api/invoices/${invoiceId}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'sent' }); // trying to revert from paid

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/final/i);
    });
  });

  // ─────────────────────────────────────────────
  // DELETE /api/invoices/:id
  // ─────────────────────────────────────────────
  describe('DELETE /api/invoices/:id', () => {
    it('should reject deleting a non-draft invoice', async () => {
      // invoiceId is now 'paid', cannot delete
      const res = await request(app)
        .delete(`/api/invoices/${invoiceId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/draft/i);
    });

    it('should successfully delete a draft invoice', async () => {
      // Create a new draft invoice to delete
      const today = new Date().toISOString().split('T')[0];
      const due = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      const createRes = await request(app)
        .post('/api/invoices')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          clientId,
          issueDate: today,
          dueDate: due,
          items: [{ description: 'Temporary Invoice', quantity: 1, unitPrice: 1000000 }]
        });

      const tempId = createRes.body.invoice.id;

      const deleteRes = await request(app)
        .delete(`/api/invoices/${tempId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(deleteRes.statusCode).toBe(200);
      expect(deleteRes.body.success).toBe(true);
      expect(deleteRes.body.message).toMatch(/berhasil dihapus/i);

      // Verify it's gone
      const getRes = await request(app)
        .get(`/api/invoices/${tempId}`)
        .set('Authorization', `Bearer ${authToken}`);
      expect(getRes.statusCode).toBe(404);
    });
  });

  // ─────────────────────────────────────────────
  // GET /api/invoices/:id/pdf
  // ─────────────────────────────────────────────
  describe('GET /api/invoices/:id/pdf', () => {
    it('should return PDF buffer with correct content-type', async () => {
      const res = await request(app)
        .get(`/api/invoices/${invoiceId}/pdf`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(/pdf/i);
      // PDF magic bytes: %PDF starts with 0x25 0x50 0x44 0x46
      expect(res.body).toBeDefined();
    });
  });
});
