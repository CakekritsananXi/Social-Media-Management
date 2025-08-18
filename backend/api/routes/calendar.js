
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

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

module.exports = router;
