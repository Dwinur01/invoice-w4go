const { Client, Invoice } = require('../models');

const getClients = async (req, res) => {
  try {
    const clients = await Client.findAll({
      where: { userId: req.user.id },
      order: [['companyName', 'ASC']]
    });
    return res.status(200).json({ success: true, clients });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mengambil data klien', error: error.message });
  }
};

const getClient = async (req, res) => {
  try {
    const { id } = req.params;
    const client = await Client.findOne({
      where: { id, userId: req.user.id },
      include: [{ model: Invoice, as: 'invoices', order: [['createdAt', 'DESC']] }]
    });

    if (!client) {
      return res.status(404).json({ success: false, message: 'Klien tidak ditemukan' });
    }

    return res.status(200).json({ success: true, client });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mengambil detail klien', error: error.message });
  }
};

const createClient = async (req, res) => {
  try {
    const { companyName, picName, email, phone, address } = req.body;

    if (!companyName || !picName || !email) {
      return res.status(400).json({ success: false, message: 'companyName, picName, dan email wajib diisi' });
    }

    const client = await Client.create({
      userId: req.user.id,
      companyName,
      picName,
      email,
      phone,
      address
    });

    return res.status(201).json({ success: true, client });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal membuat klien baru', error: error.message });
  }
};

const updateClient = async (req, res) => {
  try {
    const { id } = req.params;
    const { companyName, picName, email, phone, address } = req.body;

    const client = await Client.findOne({ where: { id, userId: req.user.id } });
    if (!client) {
      return res.status(404).json({ success: false, message: 'Klien tidak ditemukan' });
    }

    await client.update({
      companyName: companyName || client.companyName,
      picName: picName || client.picName,
      email: email || client.email,
      phone: phone !== undefined ? phone : client.phone,
      address: address !== undefined ? address : client.address
    });

    return res.status(200).json({ success: true, client });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal memperbarui data klien', error: error.message });
  }
};

const deleteClient = async (req, res) => {
  try {
    const { id } = req.params;
    const client = await Client.findOne({ where: { id, userId: req.user.id } });
    if (!client) {
      return res.status(404).json({ success: false, message: 'Klien tidak ditemukan' });
    }

    // Check if client has invoices
    const invoiceCount = await Invoice.count({ where: { clientId: id } });
    if (invoiceCount > 0) {
      return res.status(400).json({ success: false, message: 'Klien tidak dapat dihapus karena sudah memiliki histori invoice' });
    }

    await client.destroy();
    return res.status(200).json({ success: true, message: 'Klien berhasil dihapus' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal menghapus klien', error: error.message });
  }
};

module.exports = {
  getClients,
  getClient,
  createClient,
  updateClient,
  deleteClient
};
