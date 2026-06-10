const { Invoice, InvoiceItem } = require('../models');
const blockchainService = require('../services/blockchainService');

const recordInvoice = async (req, res) => {
  try {
    const { invoiceId } = req.body;
    const userId = req.user.id;

    // Find invoice and verify ownership
    const invoice = await Invoice.findOne({
      where: { id: invoiceId, userId },
      include: [{ model: InvoiceItem, as: 'items' }]
    });

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice tidak ditemukan' });
    }

    if (invoice.onChain) {
      return res.status(400).json({
        success: false,
        message: 'Invoice ini sudah direcord ke blockchain',
        txHash: invoice.txHash,
        blockNumber: invoice.blockNumber
      });
    }

    // Record invoice to Somnia Network
    const result = await blockchainService.recordInvoiceOnChain(invoice.invoiceNumber, invoice);

    // Save txHash and status to database
    await invoice.update({
      txHash: result.txHash,
      onChain: true,
      blockNumber: result.blockNumber
    });

    return res.status(200).json({
      success: true,
      message: 'Invoice berhasil direcord ke Somnia Blockchain!',
      txHash: result.txHash,
      blockNumber: result.blockNumber,
      explorerUrl: result.explorerUrl
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const verifyInvoice = async (req, res) => {
  try {
    const { invoiceNumber } = req.params;

    // Find invoice by number (Public access)
    const invoice = await Invoice.findOne({
      where: { invoiceNumber },
      include: [{ model: InvoiceItem, as: 'items' }]
    });

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice tidak ditemukan di database' });
    }

    if (!invoice.onChain) {
      return res.status(200).json({
        success: true,
        valid: false,
        message: 'Invoice ini belum direcord ke blockchain'
      });
    }

    // Call blockchain service to verify hash validity
    const result = await blockchainService.verifyInvoiceOnChain(invoice.invoiceNumber, invoice);

    return res.status(200).json({
      success: true,
      valid: result.valid,
      message: result.valid 
        ? 'Invoice VALID — Data sesuai dengan Somnia Blockchain' 
        : 'Invoice TIDAK VALID — Data telah dimodifikasi secara lokal!',
      txHash: invoice.txHash,
      blockNumber: invoice.blockNumber,
      recordedAt: result.recordedAt,
      explorerUrl: `${process.env.SOMNIA_EXPLORER_URL || 'https://shannon-explorer.somnia.network'}/tx/${invoice.txHash}`
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  recordInvoice,
  verifyInvoice
};
