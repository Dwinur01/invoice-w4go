const express = require('express');
const router = express.Router();
const blockchainController = require('../controllers/blockchainController');
const authMiddleware = require('../middleware/authMiddleware');

// Record requires authentication
router.post('/record', authMiddleware, blockchainController.recordInvoice);

// Verify is public (no authentication needed)
router.get('/verify/:invoiceNumber', blockchainController.verifyInvoice);

module.exports = router;
