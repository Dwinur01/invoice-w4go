const { Invoice } = require('../models');
const { Op } = require('sequelize');
const geminiService = require('../services/geminiService');
const emailService = require('../services/emailService');


/**
 * GET /api/agent/insights
 * Menjalankan analisis proaktif dan mengembalikan array of insight cards
 */
const getInsights = async (req, res) => {
  try {
    const userId = req.user.id;

    // Ambil semua invoice relevan (tidak termasuk draft yang belum pernah dikirim)
    const invoices = await Invoice.findAll({
      where: {
        userId,
        status: { [Op.in]: ['sent', 'overdue', 'paid'] }
      },
      attributes: [
        'id', 'invoiceNumber', 'clientName', 'clientEmail',
        'total', 'dueDate', 'issueDate', 'status', 'onChain'
      ],
      order: [['dueDate', 'ASC']],
      limit: 50
    });

    // Data summary untuk konteks Gemini
    const totalInvoices = await Invoice.count({ where: { userId } });
    const overdueCount = await Invoice.count({ where: { userId, status: 'overdue' } });
    const paidCount = await Invoice.count({ where: { userId, status: 'paid' } });
    const sentCount = await Invoice.count({ where: { userId, status: 'sent' } });

    const summaryData = {
      totalInvoices,
      overdueInvoices: overdueCount,
      paidInvoices: paidCount,
      sentInvoices: sentCount,
      today: new Date().toISOString().split('T')[0]
    };

    const invoiceData = invoices.map(inv => ({
      id: inv.id,
      invoiceNumber: inv.invoiceNumber,
      clientName: inv.clientName,
      clientEmail: inv.clientEmail,
      total: parseFloat(inv.total),
      dueDate: inv.dueDate,
      issueDate: inv.issueDate,
      status: inv.status,
      onChain: inv.onChain
    }));

    const insights = await geminiService.analyzeProactive(invoiceData, summaryData);

    return res.status(200).json({
      success: true,
      insights,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('[Agent] getInsights error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menjalankan analisis AI Agent',
      error: error.message
    });
  }
};

/**
 * POST /api/agent/remind
 * Mengirim email reminder untuk invoice IDs yang diberikan
 * Bekerja dengan SMTP sungguhan jika dikonfigurasi,
 * atau mode mock (log ke console + response sukses) jika belum.
 */
const bulkRemind = async (req, res) => {
  try {
    const userId = req.user.id;
    const { invoiceIds } = req.body;

    if (!invoiceIds || !Array.isArray(invoiceIds) || invoiceIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'invoiceIds harus berupa array yang tidak kosong'
      });
    }

    // Fetch invoice yang diminta, pastikan milik user ini
    const invoices = await Invoice.findAll({
      where: {
        id: { [Op.in]: invoiceIds },
        userId,
        status: { [Op.in]: ['sent', 'overdue'] } // Hanya invoice yang relevan
      }
    });

    if (invoices.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tidak ada invoice valid yang ditemukan untuk dikirim reminder'
      });
    }

    const results = [];
    const smtpConfigured = !!(
      process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
    );

    for (const invoice of invoices) {
      try {
        const reminderType = invoice.status === 'overdue' ? 'overdue' : 'due_soon';

        // emailService sudah punya mock built-in — akan log ke console jika SMTP tidak ada
        await emailService.sendReminderEmail(
          invoice.clientEmail,
          invoice.invoiceNumber,
          invoice.dueDate,
          invoice.total,
          reminderType
        );

        results.push({
          invoiceId: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          clientEmail: invoice.clientEmail,
          status: 'sent',
          mode: smtpConfigured ? 'real' : 'mock'
        });
      } catch (emailErr) {
        console.error(`[Agent] Failed to send reminder for ${invoice.invoiceNumber}:`, emailErr.message);
        results.push({
          invoiceId: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          clientEmail: invoice.clientEmail,
          status: 'failed',
          error: emailErr.message
        });
      }
    }

    const successCount = results.filter(r => r.status === 'sent').length;

    return res.status(200).json({
      success: true,
      message: smtpConfigured
        ? `Reminder berhasil dikirim ke ${successCount} klien via email`
        : `Reminder tercatat untuk ${successCount} klien (SMTP belum dikonfigurasi — mode demo)`,
      smtpConfigured,
      results
    });
  } catch (error) {
    console.error('[Agent] bulkRemind error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengirim reminder',
      error: error.message
    });
  }
};

module.exports = {
  getInsights,
  bulkRemind
};
