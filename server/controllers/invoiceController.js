const { Op } = require('sequelize');
const { Invoice, InvoiceItem, InvoiceLog, Client } = require('../models');
const pdfService = require('../services/pdfService');

// Helper: Generate Sequential Invoice Number
async function generateInvoiceNumber() {
  const currentYear = new Date().getFullYear();
  const prefix = `INV-${currentYear}-`;
  
  const latestInvoice = await Invoice.findOne({
    where: {
      invoiceNumber: {
        [Op.like]: `${prefix}%`
      }
    },
    order: [['invoiceNumber', 'DESC']]
  });

  let nextNum = 1;
  if (latestInvoice) {
    const lastParts = latestInvoice.invoiceNumber.split('-');
    const lastNum = parseInt(lastParts[2]);
    if (!isNaN(lastNum)) {
      nextNum = lastNum + 1;
    }
  }

  return `${prefix}${String(nextNum).padStart(4, '0')}`;
}

const getInvoices = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    
    const where = { userId: req.user.id };
    
    if (status) {
      where.status = status;
    }
    
    if (search) {
      where[Op.or] = [
        { invoiceNumber: { [Op.like]: `%${search}%` } },
        { clientName: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Invoice.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({
      success: true,
      invoices: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit)
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mengambil data invoice', error: error.message });
  }
};

const getInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await Invoice.findOne({
      where: { id, userId: req.user.id },
      include: [
        { model: InvoiceItem, as: 'items' },
        { model: InvoiceLog, as: 'logs', order: [['createdAt', 'DESC']] }
      ]
    });

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice tidak ditemukan' });
    }

    return res.status(200).json({ success: true, invoice });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mengambil detail invoice', error: error.message });
  }
};

const createInvoice = async (req, res) => {
  try {
    const { clientId, issueDate, dueDate, items = [], notes } = req.body;

    if (!clientId || !issueDate || !dueDate || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Field clientId, dates, dan items wajib diisi' });
    }

    // Fetch client details
    const client = await Client.findOne({ where: { id: clientId, userId: req.user.id } });
    if (!client) {
      return res.status(404).json({ success: false, message: 'Klien tidak ditemukan' });
    }

    // Calculate subtotal
    let subtotal = 0;
    const invoiceItemsData = items.map(item => {
      const qty = parseFloat(item.quantity) || 1;
      const price = parseFloat(item.unitPrice) || 0;
      const amount = qty * price;
      subtotal += amount;
      return {
        description: item.description,
        quantity: qty,
        unitPrice: price,
        amount
      };
    });

    const taxRate = 11.00; // PPN 11%
    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount;

    // Generate number
    const invoiceNumber = await generateInvoiceNumber();

    // Create Invoice
    const invoice = await Invoice.create({
      invoiceNumber,
      userId: req.user.id,
      clientId,
      clientName: client.companyName,
      clientEmail: client.email,
      issueDate,
      dueDate,
      subtotal,
      taxRate,
      taxAmount,
      total,
      status: 'draft',
      notes
    });

    // Save items
    await Promise.all(invoiceItemsData.map(item => 
      InvoiceItem.create({ ...item, invoiceId: invoice.id })
    ));

    // Audit log
    await InvoiceLog.create({
      invoiceId: invoice.id,
      userId: req.user.id,
      action: 'created',
      newValue: 'status: draft'
    });

    // Reload with items
    const completeInvoice = await Invoice.findOne({
      where: { id: invoice.id },
      include: [{ model: InvoiceItem, as: 'items' }]
    });

    return res.status(201).json({ success: true, invoice: completeInvoice });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal membuat invoice baru', error: error.message });
  }
};

const updateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const { clientId, issueDate, dueDate, items = [], notes } = req.body;

    const invoice = await Invoice.findOne({ where: { id, userId: req.user.id } });
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice tidak ditemukan' });
    }

    if (invoice.status !== 'draft') {
      return res.status(400).json({ success: false, message: 'Hanya invoice berstatus draft yang dapat diedit' });
    }

    const updates = {};
    if (dueDate) updates.dueDate = dueDate;
    if (issueDate) updates.issueDate = issueDate;
    if (notes !== undefined) updates.notes = notes;

    if (clientId) {
      const client = await Client.findOne({ where: { id: clientId, userId: req.user.id } });
      if (client) {
        updates.clientId = clientId;
        updates.clientName = client.companyName;
        updates.clientEmail = client.email;
      }
    }

    // Recalculate if items provided
    if (items.length > 0) {
      let subtotal = 0;
      
      // Delete old items
      await InvoiceItem.destroy({ where: { invoiceId: invoice.id } });
      
      // Save new items
      await Promise.all(items.map(async item => {
        const qty = parseFloat(item.quantity) || 1;
        const price = parseFloat(item.unitPrice) || 0;
        const amount = qty * price;
        subtotal += amount;
        
        await InvoiceItem.create({
          invoiceId: invoice.id,
          description: item.description,
          quantity: qty,
          unitPrice: price,
          amount
        });
      }));

      const taxAmount = subtotal * (invoice.taxRate / 100);
      const total = subtotal + taxAmount;

      updates.subtotal = subtotal;
      updates.taxAmount = taxAmount;
      updates.total = total;
    }

    await invoice.update(updates);

    await InvoiceLog.create({
      invoiceId: invoice.id,
      userId: req.user.id,
      action: 'updated'
    });

    const completeInvoice = await Invoice.findOne({
      where: { id: invoice.id },
      include: [{ model: InvoiceItem, as: 'items' }]
    });

    return res.status(200).json({ success: true, invoice: completeInvoice });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal memperbarui invoice', error: error.message });
  }
};

const updateInvoiceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['draft', 'sent', 'paid', 'overdue'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Status tidak valid' });
    }

    const invoice = await Invoice.findOne({ where: { id, userId: req.user.id } });
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice tidak ditemukan' });
    }

    // Validation of transitions
    const oldStatus = invoice.status;
    if (oldStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Status Paid bersifat final dan tidak bisa diubah' });
    }

    const updates = { status };
    if (status === 'paid') {
      updates.paidAt = new Date();
    }

    await invoice.update(updates);

    await InvoiceLog.create({
      invoiceId: invoice.id,
      userId: req.user.id,
      action: 'status_changed',
      oldValue: oldStatus,
      newValue: status
    });

    return res.status(200).json({ success: true, invoice });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal memperbarui status invoice', error: error.message });
  }
};

const deleteInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await Invoice.findOne({ where: { id, userId: req.user.id } });
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice tidak ditemukan' });
    }

    if (invoice.status !== 'draft') {
      return res.status(400).json({ success: false, message: 'Hanya invoice berstatus draft yang dapat dihapus' });
    }

    await invoice.destroy();
    return res.status(200).json({ success: true, message: 'Invoice berhasil dihapus' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal menghapus invoice', error: error.message });
  }
};

const exportPDF = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await Invoice.findOne({
      where: { id, userId: req.user.id },
      include: [{ model: InvoiceItem, as: 'items' }]
    });

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice tidak ditemukan' });
    }

    const pdfBuffer = await pdfService.createInvoicePDF(invoice, invoice.items);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${invoice.invoiceNumber}-${invoice.clientName.replace(/\s+/g, '_')}.pdf`);
    return res.send(pdfBuffer);
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mengekspor PDF invoice', error: error.message });
  }
};

module.exports = {
  getInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  updateInvoiceStatus,
  deleteInvoice,
  exportPDF
};
