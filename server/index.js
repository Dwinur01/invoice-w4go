const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const { sequelize } = require('./models');
const authRoutes = require('./routes/authRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');
const aiRoutes = require('./routes/aiRoutes');
const blockchainRoutes = require('./routes/blockchainRoutes');
const clientRoutes = require('./routes/clientRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const agentRoutes = require('./routes/agentRoutes');
const reminderJob = require('./jobs/reminderJob');
const { seedDemoData } = require('./services/seeder');

const app = express();
const PORT = process.env.PORT || 5000;

// Security and Logging Middleware
app.use(helmet({
  crossOriginResourcePolicy: false // Allows loading assets/files across origins
}));
app.use(cors({
  origin: '*', // Allow React client communication
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploaded files (temporary)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health Check Route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/blockchain', blockchainRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/agent', agentRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  const status = err.status || 500;
  const message = err.message || 'Terjadi kesalahan internal pada server';
  return res.status(status).json({
    success: false,
    message,
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Initialize Database & Start Server
async function startServer() {
  try {
    // 1. Authenticate & Connect
    await sequelize.authenticate();
    
    // 2. Sync Database Tables (Create tables if they don't exist)
    console.log('Syncing database tables...');
    await sequelize.sync({ force: false });
    console.log('Database synced successfully.');

    // Auto-seed demo data if empty
    await seedDemoData();

    // 3. Start Reminder Cron Scheduler
    reminderJob.initReminderJob();

    // 4. Listen
    app.listen(PORT, () => {
      console.log(`=================================================`);
      console.log(`🚀 Server Invoice Agent running in ${process.env.NODE_ENV || 'development'} mode`);
      console.log(`📡 URL: http://localhost:${PORT}`);
      console.log(`=================================================`);
    });
  } catch (error) {
    console.error('Critical: Failed to launch application server:', error);
    process.exit(1);
  }
}

startServer();
