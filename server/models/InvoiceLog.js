const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const InvoiceLog = sequelize.define('InvoiceLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  invoiceId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true // Can be null for system/cron actions
  },
  action: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  oldValue: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  newValue: {
    type: DataTypes.STRING(100),
    allowNull: true
  }
}, {
  tableName: 'invoice_logs',
  timestamps: true,
  updatedAt: false // Only needs createdAt
});

module.exports = InvoiceLog;
