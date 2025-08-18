const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.js');

// Get calendar events
router.get('/events', auth, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const db = req.app.locals.db;

    let query = `
      SELECT 
        ce.*,
        c.title as content_title,
        c.content_type,
        c.platform,
        c.status as content_status
      FROM calendar_events ce
      LEFT JOIN content c ON ce.content_id = c.id
      WHERE ce.user_id = $1
    `;

    const params = [req.user.id];

    if (start_date && end_date) {
      query += ` AND ce.scheduled_date BETWEEN $2 AND $3`;
      params.push(start_date, end_date);
    }

    query += ` ORDER BY ce.scheduled_date ASC`;

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    res.status(500).json({ error: 'Failed to fetch calendar events' });
  }
});

// Create calendar event
router.post('/events', auth, async (req, res) => {
  try {
    const { title, description, scheduled_date, event_type, content_id } = req.body;
    const db = req.app.locals.db;

    const result = await db.query(
      `INSERT INTO calendar_events (title, description, scheduled_date, event_type, content_id, user_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
       RETURNING *`,
      [title, description, scheduled_date, event_type, content_id, req.user.id]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating calendar event:', error);
    res.status(500).json({ error: 'Failed to create calendar event' });
  }
});

// Update calendar event
router.put('/events/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, scheduled_date, event_type } = req.body;
    const db = req.app.locals.db;

    const result = await db.query(
      `UPDATE calendar_events 
       SET title = $1, description = $2, scheduled_date = $3, event_type = $4, updated_at = NOW()
       WHERE id = $5 AND user_id = $6
       RETURNING *`,
      [title, description, scheduled_date, event_type, id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Calendar event not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating calendar event:', error);
    res.status(500).json({ error: 'Failed to update calendar event' });
  }
});

// Delete calendar event
router.delete('/events/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const db = req.app.locals.db;

    const result = await db.query(
      'DELETE FROM calendar_events WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Calendar event not found' });
    }

    res.json({ message: 'Calendar event deleted successfully' });
  } catch (error) {
    console.error('Error deleting calendar event:', error);
    res.status(500).json({ error: 'Failed to delete calendar event' });
  }
});

// Get content series
router.get('/content-series', auth, async (req, res) => {
  try {
    // Mock data for content series
    const contentSeries = [
      {
        id: '1',
        title: 'Weekly Tips Series',
        description: 'Educational content series',
        status: 'active',
        frequency: 'weekly',
        posts: 8,
        nextPost: '2024-01-22',
        platforms: ['instagram', 'twitter']
      },
      {
        id: '2',
        title: 'Product Highlights',
        description: 'Showcase product features',
        status: 'planning',
        frequency: 'bi-weekly',
        posts: 4,
        nextPost: '2024-01-25',
        platforms: ['facebook', 'linkedin']
      }
    ];

    res.json(contentSeries);
  } catch (error) {
    console.error('Error fetching content series:', error);
    res.status(500).json({ error: 'Failed to fetch content series' });
  }
});

// Get campaigns
router.get('/campaigns', auth, async (req, res) => {
  try {
    // Mock data for campaigns
    const campaigns = [
      {
        id: '1',
        title: 'Q1 Product Launch',
        description: 'Launch campaign for new product line',
        status: 'active',
        startDate: '2024-01-15',
        endDate: '2024-03-31',
        progress: 65,
        platforms: ['instagram', 'facebook', 'twitter']
      },
      {
        id: '2',
        title: 'Valentine\'s Day Promotion',
        description: 'Special promotion for Valentine\'s Day',
        status: 'planning',
        startDate: '2024-02-01',
        endDate: '2024-02-14',
        progress: 25,
        platforms: ['instagram', 'pinterest']
      }
    ];

    res.json(campaigns);
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    res.status(500).json({ error: 'Failed to fetch campaigns' });
  }
});

// Get resources
router.get('/resources', auth, async (req, res) => {
  try {
    // Mock data for resource planning
    const resources = [
      {
        id: '1',
        name: 'Content Creator Team',
        type: 'team',
        availability: 80,
        workload: [
          { date: '2024-01-22', hours: 6 },
          { date: '2024-01-23', hours: 8 },
          { date: '2024-01-24', hours: 4 }
        ]
      },
      {
        id: '2',
        name: 'Design Resources',
        type: 'tool',
        availability: 90,
        usage: [
          { date: '2024-01-22', hours: 3 },
          { date: '2024-01-23', hours: 5 },
          { date: '2024-01-24', hours: 2 }
        ]
      }
    ];

    res.json(resources);
  } catch (error) {
    console.error('Error fetching resources:', error);
    res.status(500).json({ error: 'Failed to fetch resources' });
  }
});

module.exports = router;