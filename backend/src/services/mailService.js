const nodemailer = require('nodemailer');
const config = require('../config/env');

class MailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
      pool: true, // Use connection pooling
      maxConnections: 5,
      maxMessages: 100,
    });
  }

  async sendMail(payload) {
    try {
      const info = await this.transporter.sendMail({
        from: payload.from,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
      });

      console.log(`[MailService] Message sent: %s`, info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error(`[MailService] Error sending email to ${payload.to}:`, error);
      return { success: false, error: error.message };
    }
  }

  async verify() {
    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error(`[MailService] SMTP Verification failed:`, error);
      return false;
    }
  }
}

module.exports = new MailService();
