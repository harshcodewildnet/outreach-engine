import React from 'react';

const SendPanel = ({ onSend, sending, result, disabled }) => {
  return (
    <div className="panel" style={{ marginTop: '2rem' }}>
      <div className="panel-title"><span>🚀</span> Action</div>
      
      {sending ? (
        <div className="empty-state loading">
          Sending emails... please wait. 
        </div>
      ) : (
        <>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
            Ready to start the outreach process? This will parse all pending records and send them via SMTP.
          </p>
          <button 
            onClick={onSend} 
            disabled={disabled}
            style={{ fontSize: '1.1rem', padding: '1rem' }}
          >
            Send Emails Now
          </button>
        </>
      )}

      {result && (
        <div style={{ 
          marginTop: '1rem', 
          padding: '1rem', 
          background: 'rgba(56, 189, 248, 0.1)', 
          borderRadius: '0.5rem',
          border: '1px solid var(--accent)'
        }}>
          <div className="label" style={{ color: 'var(--accent)' }}>Last Execution Result</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
            <span>Success: <b style={{ color: 'var(--success)' }}>{result.success}</b></span>
            <span>Failed: <b style={{ color: 'var(--error)' }}>{result.failed}</b></span>
            <span>Total: <b>{result.total}</b></span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SendPanel;
