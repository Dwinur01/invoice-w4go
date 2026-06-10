const { Invoice } = require('../models');
const { Op } = require('sequelize');

const getSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const totalCount = await Invoice.count({ where: { userId } });
    const paidCount = await Invoice.count({ where: { userId, status: 'paid' } });
    const sentCount = await Invoice.count({ where: { userId, status: 'sent' } });
    const overdueCount = await Invoice.count({ where: { userId, status: 'overdue' } });

    // Sum totals
    const paidSum = await Invoice.sum('total', { where: { userId, status: 'paid' } }) || 0;
    const pendingSum = await Invoice.sum('total', { where: { userId, status: 'sent' } }) || 0;
    const overdueSum = await Invoice.sum('total', { where: { userId, status: 'overdue' } }) || 0;

    return res.status(200).json({
      success: true,
      summary: {
        totalInvoices: totalCount,
        paidInvoicesCount: paidCount,
        sentInvoicesCount: sentCount,
        overdueInvoicesCount: overdueCount,
        paidAmount: parseFloat(paidSum),
        pendingAmount: parseFloat(pendingSum),
        overdueAmount: parseFloat(overdueSum)
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mengambil ringkasan analitik', error: error.message });
  }
};

const getMonthlyRevenue = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Fallback static data if SQL database is SQLite which doesn't support advanced DATE_FORMAT natively
    // We can write a dialect-agnostic query or do it programmatically.
    // Querying all paid invoices in the last 6 months is extremely safe and portable!
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const invoices = await Invoice.findAll({
      where: {
        userId,
        status: 'paid',
        paidAt: {
          [Op.gte]: sixMonthsAgo
        }
      },
      attributes: ['total', 'paidAt'],
      order: [['paidAt', 'ASC']]
    });

    // Aggregate by month name
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const monthlyData = {};

    // Initialize last 6 months with 0
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const label = `${months[d.getMonth()]} ${d.getFullYear().toString().substr(-2)}`;
      monthlyData[label] = 0;
    }

    invoices.forEach(inv => {
      if (inv.paidAt) {
        const date = new Date(inv.paidAt);
        const label = `${months[date.getMonth()]} ${date.getFullYear().toString().substr(-2)}`;
        if (monthlyData[label] !== undefined) {
          monthlyData[label] += parseFloat(inv.total);
        }
      }
    });

    const result = Object.keys(monthlyData).map(key => ({
      month: key,
      total: monthlyData[key]
    }));

    return res.status(200).json({ success: true, monthlyRevenue: result });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mengambil pendapatan bulanan', error: error.message });
  }
};

module.exports = {
  getSummary,
  getMonthlyRevenue
};
