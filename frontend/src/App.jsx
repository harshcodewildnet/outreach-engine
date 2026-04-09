import React, { useState, useEffect } from 'react';
import ConnectorSelector from './components/ConnectorSelector';
import PreviewPanel from './components/PreviewPanel';
import SendPanel from './components/SendPanel';
import LogsPanel from './components/LogsPanel';
import { connectorService, outreachService, logService } from './services/api';

function App() {
  const [connectors, setConnectors] = useState([]);
  const [selectedConnectorId, setSelectedConnectorId] = useState(null);
  const [previewRecords, setPreviewRecords] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState({
    connectors: true,
    preview: false,
    send: false,
    logs: false
  });
  const [sendResult, setSendResult] = useState(null);

  // Initial load
  useEffect(() => {
    fetchConnectors();
    fetchLogs();
  }, []);

  // Update preview when connector changes
  useEffect(() => {
    if (selectedConnectorId) {
      fetchPreview(selectedConnectorId);
    } else {
      setPreviewRecords([]);
    }
  }, [selectedConnectorId]);

  const fetchConnectors = async () => {
    try {
      setLoading(prev => ({ ...prev, connectors: true }));
      const data = await connectorService.getAll();
      setConnectors(data);
    } catch (err) {
      console.error('Failed to fetch connectors', err);
    } finally {
      setLoading(prev => ({ ...prev, connectors: false }));
    }
  };

  const fetchPreview = async (id) => {
    try {
      setLoading(prev => ({ ...prev, preview: true }));
      const data = await outreachService.getPreview(id);
      setPreviewRecords(data);
    } catch (err) {
      console.error('Failed to fetch preview', err);
    } finally {
      setLoading(prev => ({ ...prev, preview: false }));
    }
  };

  const fetchLogs = async () => {
    try {
      setLoading(prev => ({ ...prev, logs: true }));
      const data = await logService.getLogs();
      setLogs(data);
    } catch (err) {
      console.error('Failed to fetch logs', err);
    } finally {
      setLoading(prev => ({ ...prev, logs: false }));
    }
  };

  const handleSend = async () => {
    if (!selectedConnectorId) return;
    
    try {
      setLoading(prev => ({ ...prev, send: true }));
      const result = await outreachService.send(selectedConnectorId);
      setSendResult(result);
      fetchLogs(); // Refresh logs after sending
    } catch (err) {
      console.error('Failed to send emails', err);
    } finally {
      setLoading(prev => ({ ...prev, send: false }));
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>Modular Outreach Engine</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Standardized multitenant email distribution system
        </p>
      </header>

      <main className="dashboard-grid">
        <aside>
          <ConnectorSelector 
            connectors={connectors}
            selectedId={selectedConnectorId}
            onSelect={setSelectedConnectorId}
            loading={loading.connectors}
          />
          
          <SendPanel 
            onSend={handleSend}
            sending={loading.send}
            result={sendResult}
            disabled={!selectedConnectorId || previewRecords.length === 0}
          />

          <LogsPanel 
            logs={logs}
            onRefresh={fetchLogs}
            loading={loading.logs}
          />
        </aside>

        <section>
          <PreviewPanel 
            records={previewRecords}
            loading={loading.preview}
          />
        </section>
      </main>
    </div>
  );
}

export default App;
