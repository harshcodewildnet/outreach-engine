import React from 'react';

const LogsPanel = ({ logs, onRefresh, loading }) => {
  return (
    <div className="panel" style={{ marginTop: '2rem' }}>
      <div className="panel-title" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>📜</span> Send Logs
        </div>
        <button 
          onClick={onRefresh} 
          disabled={loading}
          style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.75rem', marginBottom: 0 }}
        >
          {loading ? '...' : 'Refresh Logs'}
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="log-table">
          <thead>
            <tr>
              <th>Recipient</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan="4" className="empty-state">No send history available.</td>
              </tr>
            ) : (
              logs.map(log => (
                <tr key={log.id}>
                  <td>{log.recipient}</td>
                  <td title={log.subject}>{log.subject.length > 30 ? log.subject.substring(0, 30) + '...' : log.subject}</td>
                  <td>
                    <span className={`status-badge ${log.status === 'sent' ? 'status-sent' : 'status-failed'}`}>
                      {log.status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {new Date(log.sent_at).toLocaleTimeString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LogsPanel;
