const fs = require('fs');
const geminiService = require('../services/geminiService');
const { Invoice, Client } = require('../models');

const generateInvoiceFromPrompt = async (req, res) => {
  try {
    const { projectName, clientInfo, description } = req.body;
    
    if (!projectName) {
      return res.status(400).json({ success: false, message: 'projectName wajib diisi' });
    }

    const result = await geminiService.generateInvoice(projectName, clientInfo, description);
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal melakukan AI generation', error: error.message });
  }
};

const extractInvoiceFromFile = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'File wajib diupload' });
  }

  const filePath = req.file.path;
  try {
    const fileBuffer = fs.readFileSync(filePath);
    const result = await geminiService.extractInvoice(fileBuffer, req.file.mimetype);
    
    // Clean up temporary uploaded file
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.error('Failed to delete temp upload file:', err.message);
    }

    return res.status(200).json({ success: true, extractedData: result });
  } catch (error) {
    // Clean up on error too
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (err) {}
    return res.status(500).json({ success: false, message: 'Gagal melakukan ekstraksi file', error: error.message });
  }
};

const chatAssistant = async (req, res) => {
  try {
    const { message, conversationHistory } = req.body;
    
    if (!message) {
      return res.status(400).json({ success: false, message: 'Pesan wajib diisi' });
    }

    // Retrieve database metrics to construct context for Gemini
    const userId = req.user.id;
    const totalCount = await Invoice.count({ where: { userId } });
    const overdueCount = await Invoice.count({ where: { userId, status: 'overdue' } });
    const paidCount = await Invoice.count({ where: { userId, status: 'paid' } });
    const sentCount = await Invoice.count({ where: { userId, status: 'sent' } });
    const draftCount = await Invoice.count({ where: { userId, status: 'draft' } });
    
    const invoices = await Invoice.findAll({
      where: { userId, status: ['sent', 'overdue'] },
      attributes: ['invoiceNumber', 'clientName', 'total', 'dueDate', 'status'],
      limit: 10
    });

    const clientCount = await Client.count({ where: { userId } });

    const contextData = {
      summary: {
        totalInvoices: totalCount,
        overdueInvoices: overdueCount,
        paidInvoices: paidCount,
        sentInvoices: sentCount,
        draftInvoices: draftCount,
        totalClientsCount: clientCount
      },
      unpaidInvoicesList: invoices.map(inv => ({
        invoiceNumber: inv.invoiceNumber,
        clientName: inv.clientName,
        total: parseFloat(inv.total),
        dueDate: inv.dueDate,
        status: inv.status
      }))
    };

    const reply = await geminiService.chat(message, conversationHistory || [], contextData);
    return res.status(200).json({ success: true, reply });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal merespons obrolan AI', error: error.message });
  }
};

module.exports = {
  generateInvoiceFromPrompt,
  extractInvoiceFromFile,
  chatAssistant
};
