
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.js');
const NotificationService = require('../services/notificationService');

const notificationService = new NotificationService();

// Get notification preferences
router.get('/preferences', auth, async (req, res) => {
  try {
    const db = req.app.locals.db;
    
    const result = await db.query(
      'SELECT * FROM notification_preferences WHERE user_id = $1',
      [req.user.id]
    );

    const preferences = result.rows[0] || {
      email: true,
      slack: false,
      teams: false,
      push: false,
      deadlines: true,
      approvals: true,
      publications: true
    };

    res.json(preferences);
  } catch (error) {
    console.error('Error fetching notification preferences:', error);
    res.status(500).json({ error: 'Failed to fetch notification preferences' });
  }
});

// Update notification preferences
router.put('/preferences', auth, async (req, res) => {
  try {
    const { email, slack, teams, push, deadlines, approvals, publications, slackWebhook, teamsWebhook } = req.body;
    const db = req.app.locals.db;

    const result = await db.query(
      `INSERT INTO notification_preferences 
       (user_id, email, slack, teams, push, deadlines, approvals, publications, slack_webhook, teams_webhook, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
       ON CONFLICT (user_id) 
       DO UPDATE SET 
         email = $2, slack = $3, teams = $4, push = $5, 
         deadlines = $6, approvals = $7, publications = $8,
         slack_webhook = $9, teams_webhook = $10, updated_at = NOW()
       RETURNING *`,
      [req.user.id, email, slack, teams, push, deadlines, approvals, publications, slackWebhook, teamsWebhook]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating notification preferences:', error);
    res.status(500).json({ error: 'Failed to update notification preferences' });
  }
});

// Send test notification
router.post('/test', auth, async (req, res) => {
  try {
    const { type, channel } = req.body;
    const db = req.app.locals.db;

    // Get user email and preferences
    const userResult = await db.query(
      'SELECT email FROM users WHERE id = $1',
      [req.user.id]
    );

    const prefsResult = await db.query(
      'SELECT * FROM notification_preferences WHERE user_id = $1',
      [req.user.id]
    );

    const user = userResult.rows[0];
    const preferences = prefsResult.rows[0] || {};

    const testData = {
      title: 'Test Notification',
      email: user.email,
      slackWebhook: preferences.slack_webhook,
      teamsWebhook: preferences.teams_webhook,
      deadline: new Date().toLocaleDateString(),
      status: 'test',
      platform: 'Test Platform'
    };

    const result = await notificationService.sendNotification(
      req.user.id,
      type || 'deadline_reminder',
      testData,
      { [channel]: true }
    );

    res.json(result);
  } catch (error) {
    console.error('Error sending test notification:', error);
    res.status(500).json({ error: 'Failed to send test notification' });
  }
});

// Send notification (internal API)
router.post('/send', auth, async (req, res) => {
  try {
    const { userId, type, data, preferences } = req.body;

    const result = await notificationService.sendNotification(userId, type, data, preferences);
    res.json(result);
  } catch (error) {
    console.error('Error sending notification:', error);
    res.status(500).json({ error: 'Failed to send notification' });
  }
});

// Get notification history
router.get('/history', auth, async (req, res) => {
  try {
    const db = req.app.locals.db;
    
    const result = await db.query(
      `SELECT * FROM notification_history 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 50`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching notification history:', error);
    res.status(500).json({ error: 'Failed to fetch notification history' });
  }
});

module.exports = router;
