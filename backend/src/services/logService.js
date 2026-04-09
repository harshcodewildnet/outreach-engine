/**
 * In-memory log store for MVP. 
 * Should be swapped for PostgreSQL logic in production.
 */
class LogService {
  constructor() {
    this.logs = [];
  }

  async log(entry) {
    const logEntry = {
      id: Math.random().toString(36).substr(2, 9),
      recipient: entry.recipient,
      subject: entry.subject,
      status: entry.status,
      error: entry.error || null,
      message_id: entry.message_id || null,
      connector_id: entry.connector_id,
      sent_at: new Date().toISOString(),
    };

    this.logs.unshift(logEntry); // Newest first
    
    // Keep only last 1000 logs in memory
    if (this.logs.length > 1000) {
      this.logs.pop();
    }

    return logEntry;
  }

  async getLogs() {
    return this.logs;
  }
}

module.exports = new LogService();
