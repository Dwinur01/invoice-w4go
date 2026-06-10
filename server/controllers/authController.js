const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'web4go_invoice_agent_super_secret_key_2025',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const register = async (req, res) => {
  try {
    const { name, email, password, confirmPassword, role } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ success: false, message: 'Semua field wajib diisi' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Konfirmasi password tidak cocok' });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password minimal 8 karakter' });
    }

    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    if (!hasLetter || !hasNumber) {
      return res.status(400).json({ success: false, message: 'Password harus mengandung huruf dan angka' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email sudah terdaftar' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'finance'
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mendaftar user baru', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email dan password wajib diisi' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Kredensial tidak valid' });
    }

    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'Akun dinonaktifkan' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Kredensial tidak valid' });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal melakukan login', error: error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = req.user;
    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mengambil data profil', error: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, currentPassword, newPassword, confirmNewPassword } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    }

    const updates = {};

    // Update name jika diberikan
    if (name && name.trim()) {
      updates.name = name.trim();
    }

    // Update password jika diberikan
    if (currentPassword || newPassword || confirmNewPassword) {
      if (!currentPassword || !newPassword || !confirmNewPassword) {
        return res.status(400).json({ success: false, message: 'Semua field password wajib diisi (password lama, baru, dan konfirmasi)' });
      }

      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Password lama tidak cocok' });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ success: false, message: 'Password baru minimal 8 karakter' });
      }

      const hasLetter = /[a-zA-Z]/.test(newPassword);
      const hasNumber = /[0-9]/.test(newPassword);
      if (!hasLetter || !hasNumber) {
        return res.status(400).json({ success: false, message: 'Password baru harus mengandung huruf dan angka' });
      }

      if (newPassword !== confirmNewPassword) {
        return res.status(400).json({ success: false, message: 'Konfirmasi password baru tidak cocok' });
      }

      updates.password = newPassword; // akan di-hash oleh hook beforeUpdate di model
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'Tidak ada data yang diubah' });
    }

    await user.update(updates);

    return res.status(200).json({
      success: true,
      message: 'Profil berhasil diperbarui',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal memperbarui profil', error: error.message });
  }
};

const getSystemStatus = async (req, res) => {
  try {
    const geminiConfigured = !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '');
    const blockchainConfigured = !!(
      process.env.SOMNIA_PRIVATE_KEY &&
      process.env.SOMNIA_PRIVATE_KEY.startsWith('0x') &&
      process.env.CONTRACT_ADDRESS &&
      process.env.CONTRACT_ADDRESS.startsWith('0x')
    );
    const smtpConfigured = !!(
      process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_USER !== 'your_email@gmail.com' &&
      process.env.SMTP_PASS &&
      process.env.SMTP_PASS !== 'your_app_password'
    );

    return res.status(200).json({
      success: true,
      status: {
        gemini: {
          configured: geminiConfigured,
          label: geminiConfigured ? 'Terhubung' : 'Mock Mode',
          mode: geminiConfigured ? 'live' : 'mock'
        },
        blockchain: {
          configured: blockchainConfigured,
          label: blockchainConfigured ? 'EVM Active' : 'Mock Mode',
          mode: blockchainConfigured ? 'live' : 'mock',
          network: 'Somnia Testnet (Chain 50312)',
          explorerUrl: process.env.SOMNIA_EXPLORER_URL || 'https://shannon-explorer.somnia.network'
        },
        smtp: {
          configured: smtpConfigured,
          label: smtpConfigured ? 'Terhubung' : 'Standby (Mock)',
          mode: smtpConfigured ? 'live' : 'mock'
        }
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mengambil status sistem', error: error.message });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  getSystemStatus
};
