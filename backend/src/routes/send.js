const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const PgConnector = require('../connectors/pgConnector');
const parserLoader = require('../parsers/parserLoader');
const templateService = require('../services/templateService');
const mailService = require('../services/mailService');
const logService = require('../services/logService');

const CONNECTORS_FILE = path.join(__dirname, '../config/connectors.json');

router.post('/:connectorId', async (req, res) => {
  try {
    const { connectorId } = req.params;
    
    // Load config
    const data = fs.readFileSync(CONNECTORS_FILE, 'utf8');
    const connectors = JSON.parse(data);
    const connectorConfig = connectors.find(c => c.id === connectorId);
    
    if (!connectorConfig) {
      return res.status(404).json({ error: 'Connector not found' });
    }

    // Initialize
    const connector = new PgConnector(connectorConfig);
    const parse = parserLoader(connectorConfig);

    // Fetch and prepare payloads
    const rawRecords = await connector.fetchRecords();
    const payloads = rawRecords.map(row => {
      const normalized = parse(row);
      const html = templateService.render('default', normalized);
      return { ...normalized, html };
    });

    await connector.close();

    // In-process "queue" for MVP
    // For production, this should be pushed to BullMQ/Redis
    const results = {
      total: payloads.length,
      success: 0,
      failed: 0,
    };

    // Process sends in parallel (limited by pooling in mailService)
    const sendPromises = payloads.map(async (payload) => {
      const result = await mailService.sendMail(payload);
      
      if (result.success) {
        results.success++;
        await logService.log({
          recipient: payload.to,
          subject: payload.subject,
          status: 'sent',
          message_id: result.messageId,
          connector_id: connectorId
        });
      } else {
        results.failed++;
        await logService.log({
          recipient: payload.to,
          subject: payload.subject,
          status: 'failed',
          error: result.error,
          connector_id: connectorId
        });
      }
    });

    // Wait for all sends to complete (or fail)
    // Note: In a real queue, this would return immediately with a job ID
    await Promise.all(sendPromises);

    res.json({
      message: 'Outreach process completed',
      ...results
    });

  } catch (error) {
    console.error(`[SendRoute] Error:`, error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
