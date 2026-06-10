const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const authMiddleware = require('../middleware/authMiddleware');
const uploadMiddleware = require('../middleware/uploadMiddleware');

// Secure all AI endpoints
router.use(authMiddleware);

router.post('/generate-invoice', aiController.generateInvoiceFromPrompt);
router.post('/extract-invoice', uploadMiddleware.single('file'), aiController.extractInvoiceFromFile);
router.post('/chat', aiController.chatAssistant);

module.exports = router;
