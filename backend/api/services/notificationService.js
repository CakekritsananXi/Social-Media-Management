
const nodemailer = require('nodemailer');

class NotificationService {
  constructor() {
    this.emailTransporter = null;
    this.initializeEmailTransporter();
  }

  initializeEmailTransporter() {
    try {
      this.emailTransporter = nodemailer.createTransporter({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: process.env.SMTP_PORT || 587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
    } catch (error) {
      console.error('Failed to initialize email transporter:', error);
    }
  }

  // Email notifications
  async sendEmail(to, subject, content, isHtml = false) {
    try {
      if (!this.emailTransporter) {
        throw new Error('Email transporter not initialized');
      }

      const mailOptions = {
        from: process.env.SMTP_FROM || 'noreply@socialmedia-dashboard.com',
        to,
        subject,
        [isHtml ? 'html' : 'text']: content
      };

      const result = await this.emailTransporter.sendMail(mailOptions);
      console.log('Email sent successfully:', result.messageId);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('Failed to send email:', error);
      return { success: false, error: error.message };
    }
  }

  // Slack notifications
  async sendSlackMessage(webhook, message, channel = null) {
    try {
      const payload = {
        text: message,
        ...(channel && { channel })
      };

      const response = await fetch(webhook, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Slack API error: ${response.statusText}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Failed to send Slack message:', error);
      return { success: false, error: error.message };
    }
  }

  // Microsoft Teams notifications
  async sendTeamsMessage(webhook, message) {
    try {
      const payload = {
        "@type": "MessageCard",
        "@context": "https://schema.org/extensions",
        "summary": "Social Media Dashboard Notification",
        "themeColor": "0078D4",
        "sections": [{
          "activityTitle": "Social Media Dashboard",
          "activitySubtitle": "Notification",
          "text": message
        }]
      };

      const response = await fetch(webhook, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Teams API error: ${response.statusText}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Failed to send Teams message:', error);
      return { success: false, error: error.message };
    }
  }

  // Push notifications (for future mobile app integration)
  async sendPushNotification(deviceToken, title, body, data = {}) {
    try {
      // This would integrate with Firebase Cloud Messaging or similar service
      console.log('Push notification would be sent:', { deviceToken, title, body, data });
      return { success: true, note: 'Push notification service not fully implemented' };
    } catch (error) {
      console.error('Failed to send push notification:', error);
      return { success: false, error: error.message };
    }
  }

  // Notification templates
  getEmailTemplate(type, data) {
    const templates = {
      deadline_reminder: {
        subject: `Deadline Reminder: ${data.title}`,
        html: `
          <h2>Deadline Reminder</h2>
          <p>Your content "${data.title}" is due on ${data.deadline}.</p>
          <p>Status: ${data.status}</p>
          <p>Please complete it as soon as possible.</p>
        `
      },
      approval_request: {
        subject: `Approval Required: ${data.title}`,
        html: `
          <h2>Approval Request</h2>
          <p>Content "${data.title}" requires your approval.</p>
          <p>Submitted by: ${data.author}</p>
          <p>Platform: ${data.platform}</p>
          <a href="${data.reviewUrl}">Review Content</a>
        `
      },
      content_published: {
        subject: `Content Published: ${data.title}`,
        html: `
          <h2>Content Published Successfully</h2>
          <p>Your content "${data.title}" has been published on ${data.platform}.</p>
          <p>Published at: ${data.publishedAt}</p>
          <a href="${data.contentUrl}">View Content</a>
        `
      }
    };

    return templates[type] || { subject: 'Notification', html: 'You have a new notification.' };
  }

  // Send notification based on type and preferences
  async sendNotification(userId, type, data, preferences = {}) {
    try {
      const results = [];

      // Email notification
      if (preferences.email !== false) {
        const template = this.getEmailTemplate(type, data);
        const emailResult = await this.sendEmail(data.email, template.subject, template.html, true);
        results.push({ channel: 'email', ...emailResult });
      }

      // Slack notification
      if (preferences.slack && data.slackWebhook) {
        const message = `${type.replace('_', ' ').toUpperCase()}: ${data.title}`;
        const slackResult = await this.sendSlackMessage(data.slackWebhook, message);
        results.push({ channel: 'slack', ...slackResult });
      }

      // Teams notification
      if (preferences.teams && data.teamsWebhook) {
        const message = `${type.replace('_', ' ').toUpperCase()}: ${data.title}`;
        const teamsResult = await this.sendTeamsMessage(data.teamsWebhook, message);
        results.push({ channel: 'teams', ...teamsResult });
      }

      return { success: true, results };
    } catch (error) {
      console.error('Failed to send notifications:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = NotificationService;
