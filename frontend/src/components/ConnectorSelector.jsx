import React from 'react';

const ConnectorSelector = ({ connectors, selectedId, onSelect, loading }) => {
  return (
    <div className="panel">
      <div className="panel-title">
        <span>🔌</span> Database Connector
      </div>
      <p className="label">Select Source Database</p>
      <select 
        value={selectedId || ''} 
        onChange={(e) => onSelect(e.target.value)}
        disabled={loading}
      >
        <option value="" disabled>Select a team database...</option>
        {connectors.map(c => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      
      {selectedId && (
        <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Active: {connectors.find(c => c.id === selectedId)?.name}
        </div>
      )}
    </div>
  );
};

export default ConnectorSelector;
