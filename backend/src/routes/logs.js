const express = require('express');
const router = express.Router();
const logService = require('../services/logService');

router.get('/', async (req, res) => {
  try {
    const logs = await logService.getLogs();
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
});

module.exports = router;
