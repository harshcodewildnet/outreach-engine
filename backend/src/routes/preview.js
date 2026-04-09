const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const PgConnector = require('../connectors/pgConnector');
const parserLoader = require('../parsers/parserLoader');
const templateService = require('../services/templateService');

const CONNECTORS_FILE = path.join(__dirname, '../config/connectors.json');

router.get('/:connectorId', async (req, res) => {
  try {
    const { connectorId } = req.params;
    
    // Load connector config
    const data = fs.readFileSync(CONNECTORS_FILE, 'utf8');
    const connectors = JSON.parse(data);
    const connectorConfig = connectors.find(c => c.id === connectorId);
    
    if (!connectorConfig) {
      return res.status(404).json({ error: 'Connector not found' });
    }

    // Initialize connector and parser
    const connector = new PgConnector(connectorConfig);
    const parse = parserLoader(connectorConfig);

    // Fetch and parse records
    const rawRecords = await connector.fetchRecords();
    const parsedRecords = rawRecords.map(row => {
      const normalized = parse(row);
      // Generate preview HTML
      const html = templateService.render('default', normalized);
      return { ...normalized, html };
    });

    await connector.close();
    res.json(parsedRecords);
  } catch (error) {
    console.error(`[PreviewRoute] Error:`, error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
