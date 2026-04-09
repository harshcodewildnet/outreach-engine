const express = require('express');
const cors = require('cors');
const config = require('./config/env');

// Routes
const connectorRoutes = require('./routes/connectors');
const previewRoutes = require('./routes/preview');
const sendRoutes = require('./routes/send');
const logRoutes = require('./routes/logs');

const app = express();

app.use(cors());
app.use(express.json());

// Root path
app.get('/', (req, res) => {
  res.send(`
    <h1>Modular Outreach Engine API</h1>
    <p>The backend is running. Access the dashboard via the frontend dev server.</p>
    <ul>
      <li><a href="/health">Health Check</a></li>
      <li><a href="/api/connectors">Connectors API</a></li>
      <li><a href="/api/logs">Logs API</a></li>
    </ul>
  `);
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    dummy_mode: !config.useRealDb
  });
});

// API Routes
app.use('/api/connectors', connectorRoutes);
app.use('/api/preview', previewRoutes);
app.use('/api/send', sendRoutes);
app.use('/api/logs', logRoutes);

// Error Handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(config.port, () => {
  console.log(`==========================================`);
  console.log(`Modular Outreach Engine Backend`);
  console.log(`Port: ${config.port}`);
  console.log(`Mode: ${config.useRealDb ? 'REAL DATABASE' : 'DUMMY DATA'}`);
  console.log(`==========================================`);
});
