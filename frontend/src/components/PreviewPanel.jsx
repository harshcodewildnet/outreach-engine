import React from 'react';

const PreviewPanel = ({ records, loading }) => {
  if (loading) return <div className="panel loading">Loading preview...</div>;
  
  if (!records || records.length === 0) {
    return (
      <div className="panel">
        <div className="panel-title"><span>👀</span> Preview</div>
        <div className="empty-state">No records to preview. Select a database or refresh.</div>
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="panel-title"><span>👀</span> Preview ({records.length} records)</div>
      <div className="preview-list">
        {records.map((record, index) => (
          <div key={index} className="preview-card">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <div className="label">To</div>
                <div className="value">{record.to}</div>
              </div>
              <div>
                <div className="label">Subject</div>
                <div className="value">{record.subject}</div>
              </div>
            </div>
            
            <div className="label">Email Body (Rendered)</div>
            <div className="html-preview" dangerouslySetInnerHTML={{ __html: record.html }} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default PreviewPanel;
