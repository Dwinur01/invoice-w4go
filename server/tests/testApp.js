/**
 * Helper untuk membuat Express app yang dipakai oleh semua test
 * tanpa menjalankan app.listen() (supertest akan handle itu sendiri).
 */
require('./setup');

const express = require('express');
const cors = require('cors');
const { sequelize } = require('../models');

const authRoutes = require('../routes/authRoutes');
const invoiceRoutes = require('../routes/invoiceRoutes');
const clientRoutes = require('../routes/clientRoutes');
const analyticsRoutes = require('../routes/analyticsRoutes');
const blockchainRoutes = require('../routes/blockchainRoutes');
const aiRoutes = require('../routes/aiRoutes');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/blockchain', blockchainRoutes);
app.use('/api/ai', aiRoutes);

// Global error handler (same as production)
app.use((err, req, res, next) => {
  const status = err.status || 500;
  return res.status(status).json({ success: false, message: err.message });
});

// Sync DB sekali sebelum semua test
beforeAll(async () => {
  await sequelize.sync({ force: true });
});

// Tutup koneksi DB setelah semua test selesai
afterAll(async () => {
  await sequelize.close();
});

module.exports = app;
