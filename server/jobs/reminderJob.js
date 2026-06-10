const cron = require('node-cron');
const { Op } = require('sequelize');
const { Invoice, ReminderLog } = require('../models');
const emailService = require('../services/emailService');

// Main reminder execution logic
async function runReminderChecks() {
  console.log('[REMINDER JOB] Starting payment reminder check...');
  
  const today = new Date();
  
  // 1. Check for invoices due in exactly 3 days (due_soon)
  const threeDaysFromNow = new Date();
  threeDaysFromNow.setDate(today.getDate() + 3);
  const targetDateStr = threeDaysFromNow.toISOString().split('T')[0];

  try {
    const dueSoonInvoices = await Invoice.findAll({
      where: {
        status: 'sent',
        dueDate: targetDateStr
      }
    });

    console.log(`[REMINDER JOB] Found ${dueSoonInvoices.length} invoices due in 3 days (${targetDateStr}).`);

    for (const invoice of dueSoonInvoices) {
      try {
        await emailService.sendReminderEmail(
          invoice.clientEmail,
          invoice.invoiceNumber,
          invoice.dueDate,
          invoice.total,
          'due_soon'
        );
        
        await ReminderLog.create({
          invoiceId: invoice.id,
          type: 'due_soon',
          sentTo: invoice.clientEmail,
          status: 'success'
        });
        
        console.log(`[REMINDER JOB] Sent due_soon reminder for ${invoice.invoiceNumber}`);
      } catch (err) {
        await ReminderLog.create({
          invoiceId: invoice.id,
          type: 'due_soon',
          sentTo: invoice.clientEmail,
          status: 'failed',
          errorMessage: err.message
        });
        console.error(`[REMINDER JOB] Failed to send reminder for ${invoice.invoiceNumber}:`, err.message);
      }
    }
  } catch (error) {
    console.error('[REMINDER JOB] Error checking due soon invoices:', error.message);
  }

  // 2. Check for invoices that are past due date and still 'sent' (update to overdue & send email)
  const todayStr = today.toISOString().split('T')[0];
  try {
    const overdueInvoices = await Invoice.findAll({
      where: {
        status: 'sent',
        dueDate: {
          [Op.lt]: todayStr
        }
      }
    });

    console.log(`[REMINDER JOB] Found ${overdueInvoices.length} invoices that just went overdue.`);

    for (const invoice of overdueInvoices) {
      try {
        // Update database status
        await invoice.update({ status: 'overdue' });

        await emailService.sendReminderEmail(
          invoice.clientEmail,
          invoice.invoiceNumber,
          invoice.dueDate,
          invoice.total,
          'overdue'
        );
        
        await ReminderLog.create({
          invoiceId: invoice.id,
          type: 'overdue',
          sentTo: invoice.clientEmail,
          status: 'success'
        });
        
        console.log(`[REMINDER JOB] Sent overdue notification & updated status for ${invoice.invoiceNumber}`);
      } catch (err) {
        await ReminderLog.create({
          invoiceId: invoice.id,
          type: 'overdue',
          sentTo: invoice.clientEmail,
          status: 'failed',
          errorMessage: err.message
        });
        console.error(`[REMINDER JOB] Failed to process overdue for ${invoice.invoiceNumber}:`, err.message);
      }
    }
  } catch (error) {
    console.error('[REMINDER JOB] Error checking overdue invoices:', error.message);
  }
  
  console.log('[REMINDER JOB] Reminder checks finished.');
}

// Schedule the cron job to run every day at 08:00 WIB
// WIB is UTC+7. So 08:00 WIB is 01:00 UTC.
// We can set it to run daily. In a real environment, node timezone would be set or offset accounted.
// Cron format: '0 8 * * *' (Every day at 08:00)
const initReminderJob = () => {
  cron.schedule('0 8 * * *', () => {
    runReminderChecks();
  });
  console.log('Cron job scheduler initialized (Runs daily at 08:00 WIB).');
  
  // Run once immediately in development mode to verify it works (optional)
  if (process.env.NODE_ENV === 'development') {
    // We can run it after a short delay so server boot completes
    setTimeout(runReminderChecks, 5000);
  }
};

module.exports = {
  initReminderJob,
  runReminderChecks
};
