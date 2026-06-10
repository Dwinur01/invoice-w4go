const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Otorisasi ditolak, token tidak ada' });
    }

    const token = authHeader.split(' ')[1];
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'web4go_invoice_agent_super_secret_key_2025');
      
      const user = await User.findByPk(decoded.id);
      if (!user) {
        return res.status(401).json({ success: false, message: 'User tidak ditemukan' });
      }

      if (!user.isActive) {
        return res.status(401).json({ success: false, message: 'Akun dinonaktifkan, silakan hubungi admin' });
      }

      // Attach user object to request
      req.user = user;
      next();
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ success: false, message: 'Sesi kedaluwarsa, silakan login kembali' });
      }
      return res.status(401).json({ success: false, message: 'Token tidak valid' });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
  }
};

module.exports = authMiddleware;
