const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReminderLog = sequelize.define('ReminderLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  invoiceId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('due_soon', 'overdue'),
    allowNull: false
  },
  sentTo: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('success', 'failed'),
    allowNull: false
  },
  errorMessage: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'reminder_logs',
  timestamps: true,
  updatedAt: false // Only needs createdAt/sentAt (Sequelize maps to createdAt by default)
});

module.exports = ReminderLog;
