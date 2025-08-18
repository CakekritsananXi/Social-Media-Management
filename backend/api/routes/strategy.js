
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Get content pillars
router.get('/pillars', auth, async (req, res) => {
  try {
    const db = req.app.locals.db;
    
    const result = await db.query(`
      SELECT 
        cp.*,
        COUNT(c.id) as content_count
      FROM content_pillars cp
      LEFT JOIN content c ON cp.id = c.pillar_id
      WHERE cp.user_id = $1
      GROUP BY cp.id
      ORDER BY cp.created_at DESC
    `, [req.user.id]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching content pillars:', error);
    res.status(500).json({ error: 'Failed to fetch content pillars' });
  }
});

// Create content pillar
router.post('/pillars', auth, async (req, res) => {
  try {
    const { name, description, color, target_percentage } = req.body;
    const db = req.app.locals.db;
    
    const result = await db.query(
      `INSERT INTO content_pillars (name, description, color, target_percentage, user_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING *`,
      [name, description, color, target_percentage, req.user.id]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating content pillar:', error);
    res.status(500).json({ error: 'Failed to create content pillar' });
  }
});

// Get strategic goals
router.get('/goals', auth, async (req, res) => {
  try {
    const db = req.app.locals.db;
    
    const result = await db.query(`
      SELECT * FROM strategic_goals
      WHERE user_id = $1
      ORDER BY created_at DESC
    `, [req.user.id]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching strategic goals:', error);
    res.status(500).json({ error: 'Failed to fetch strategic goals' });
  }
});

// Create strategic goal
router.post('/goals', auth, async (req, res) => {
  try {
    const { title, description, target_value, current_value, deadline, status } = req.body;
    const db = req.app.locals.db;
    
    const result = await db.query(
      `INSERT INTO strategic_goals (title, description, target_value, current_value, deadline, status, user_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING *`,
      [title, description, target_value, current_value, deadline, status, req.user.id]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating strategic goal:', error);
    res.status(500).json({ error: 'Failed to create strategic goal' });
  }
});

// Update strategic goal
router.put('/goals/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, target_value, current_value, deadline, status } = req.body;
    const db = req.app.locals.db;
    
    const result = await db.query(
      `UPDATE strategic_goals 
       SET title = $1, description = $2, target_value = $3, current_value = $4, 
           deadline = $5, status = $6, updated_at = NOW()
       WHERE id = $7 AND user_id = $8
       RETURNING *`,
      [title, description, target_value, current_value, deadline, status, id, req.user.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Strategic goal not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating strategic goal:', error);
    res.status(500).json({ error: 'Failed to update strategic goal' });
  }
});

// Get content briefs
router.get('/briefs', auth, async (req, res) => {
  try {
    const db = req.app.locals.db;
    
    const result = await db.query(`
      SELECT 
        cb.*,
        cp.name as pillar_name
      FROM content_briefs cb
      LEFT JOIN content_pillars cp ON cb.pillar_id = cp.id
      WHERE cb.user_id = $1
      ORDER BY cb.created_at DESC
    `, [req.user.id]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching content briefs:', error);
    res.status(500).json({ error: 'Failed to fetch content briefs' });
  }
});

// Create content brief
router.post('/briefs', auth, async (req, res) => {
  try {
    const { title, objective, target_audience, key_messages, tone, pillar_id } = req.body;
    const db = req.app.locals.db;
    
    const result = await db.query(
      `INSERT INTO content_briefs (title, objective, target_audience, key_messages, tone, pillar_id, user_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING *`,
      [title, objective, target_audience, JSON.stringify(key_messages), tone, pillar_id, req.user.id]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating content brief:', error);
    res.status(500).json({ error: 'Failed to create content brief' });
  }
});

module.exports = router;
