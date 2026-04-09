const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const CONNECTORS_FILE = path.join(__dirname, '../config/connectors.json');

router.get('/', (req, res) => {
  try {
    const data = fs.readFileSync(CONNECTORS_FILE, 'utf8');
    const connectors = JSON.parse(data);
    
    // Remove sensitive info before sending to frontend
    const sanitized = connectors.map(c => {
      const { password, user, host, ...rest } = c;
      return rest;
    });
    
    res.json(sanitized);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch connectors' });
  }
});

router.post('/', (req, res) => {
  try {
    const newConnector = {
      id: Math.random().toString(36).substr(2, 9),
      ...req.body
    };

    const data = fs.readFileSync(CONNECTORS_FILE, 'utf8');
    const connectors = JSON.parse(data);
    connectors.push(newConnector);
    
    fs.writeFileSync(CONNECTORS_FILE, JSON.stringify(connectors, null, 2));
    
    res.status(201).json(newConnector);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create connector' });
  }
});

module.exports = router;
