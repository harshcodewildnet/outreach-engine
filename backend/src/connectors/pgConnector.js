const { Pool } = require('pg');
const config = require('../config/env');

// Dummy data for when real DB is not available
const dummyData = [
  {
    sender_email: "noreply@sales-alpha.com",
    recipient_email: "client1@example.com",
    email_subject: "Follow up on your inquiry",
    email_body: "Hi Jane,\n\nI wanted to follow up on our last conversation regarding our sales package. Let me know if you have any questions.\n\nBest,\nSales Team",
    first_name: "Jane",
    company_name: "Tech Corp",
    status: "pending"
  },
  {
    sender_email: "noreply@sales-alpha.com",
    recipient_email: "client2@example.com",
    email_subject: "Exciting opportunity for your business",
    email_body: "Hi John,\n\nWe have some great new offers that could benefit your marketing efforts. Can we chat tomorrow?\n\nRegards,\nMarketing Specialist",
    first_name: "John",
    company_name: "Global Solutions",
    status: "pending"
  }
];

class PgConnector {
  constructor(connectorConfig) {
    this.config = connectorConfig;
    this.pool = null;

    if (config.useRealDb) {
      this.pool = new Pool({
        host: connectorConfig.host,
        port: connectorConfig.port,
        database: connectorConfig.database,
        user: connectorConfig.user,
        password: connectorConfig.password,
      });
    }
  }

  async fetchRecords() {
    if (!config.useRealDb) {
      console.log(`[PgConnector] Using dummy data for connector ${this.config.id}`);
      return dummyData;
    }

    try {
      const { table, filters } = this.config;
      let query = `SELECT * FROM ${table}`;
      const values = [];

      if (filters && Object.keys(filters).length > 0) {
        const filterClauses = Object.keys(filters).map((key, index) => {
          values.push(filters[key]);
          return `${key} = $${index + 1}`;
        });
        query += ` WHERE ${filterClauses.join(' AND ')}`;
      }

      const result = await this.pool.query(query, values);
      return result.rows;
    } catch (error) {
      console.error(`[PgConnector] Error fetching records:`, error);
      throw error;
    }
  }

  async close() {
    if (this.pool) {
      await this.pool.end();
    }
  }
}

module.exports = PgConnector;
