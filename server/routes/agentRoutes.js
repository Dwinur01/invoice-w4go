const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getInsights, bulkRemind } = require('../controllers/agentController');

// Secure all agent endpoints
router.use(authMiddleware);

// GET /api/agent/insights — analisis proaktif AI Agent
router.get('/insights', getInsights);

// POST /api/agent/remind — kirim bulk reminder dari insight card
router.post('/remind', bulkRemind);

module.exports = router;

