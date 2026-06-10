const sequelize = require('../config/database');
const User = require('./User');
const Client = require('./Client');
const Invoice = require('./Invoice');
const InvoiceItem = require('./InvoiceItem');
const InvoiceLog = require('./InvoiceLog');
const ReminderLog = require('./ReminderLog');

// Relations
// User <-> Client
User.hasMany(Client, { foreignKey: 'userId', as: 'clients' });
Client.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User <-> Invoice
User.hasMany(Invoice, { foreignKey: 'userId', as: 'invoices' });
Invoice.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Client <-> Invoice
Client.hasMany(Invoice, { foreignKey: 'clientId', as: 'invoices' });
Invoice.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });

// Invoice <-> InvoiceItem
Invoice.hasMany(InvoiceItem, { foreignKey: 'invoiceId', as: 'items', onDelete: 'CASCADE' });
InvoiceItem.belongsTo(Invoice, { foreignKey: 'invoiceId', as: 'invoice' });

// Invoice <-> InvoiceLog
Invoice.hasMany(InvoiceLog, { foreignKey: 'invoiceId', as: 'logs', onDelete: 'CASCADE' });
InvoiceLog.belongsTo(Invoice, { foreignKey: 'invoiceId', as: 'invoice' });

// Invoice <-> ReminderLog
Invoice.hasMany(ReminderLog, { foreignKey: 'invoiceId', as: 'reminders', onDelete: 'CASCADE' });
ReminderLog.belongsTo(Invoice, { foreignKey: 'invoiceId', as: 'invoice' });

module.exports = {
  sequelize,
  User,
  Client,
  Invoice,
  InvoiceItem,
  InvoiceLog,
  ReminderLog
};
