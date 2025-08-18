
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Get team members
router.get('/team', auth, async (req, res) => {
  try {
    const db = req.app.locals.db;
    
    const result = await db.query(`
      SELECT 
        u.id,
        u.email,
        u.name,
        tm.role,
        tm.joined_at,
        tm.status
      FROM team_members tm
      JOIN users u ON tm.user_id = u.id
      WHERE tm.team_id = (
        SELECT team_id FROM team_members WHERE user_id = $1 LIMIT 1
      )
      ORDER BY tm.joined_at DESC
    `, [req.user.id]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching team members:', error);
    res.status(500).json({ error: 'Failed to fetch team members' });
  }
});

// Get shared projects
router.get('/projects', auth, async (req, res) => {
  try {
    const db = req.app.locals.db;
    
    const result = await db.query(`
      SELECT 
        sp.*,
        u.name as owner_name,
        (SELECT COUNT(*) FROM project_collaborators pc WHERE pc.project_id = sp.id) as collaborator_count
      FROM shared_projects sp
      JOIN users u ON sp.owner_id = u.id
      WHERE sp.id IN (
        SELECT project_id FROM project_collaborators WHERE user_id = $1
        UNION
        SELECT id FROM shared_projects WHERE owner_id = $1
      )
      ORDER BY sp.updated_at DESC
    `, [req.user.id]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching shared projects:', error);
    res.status(500).json({ error: 'Failed to fetch shared projects' });
  }
});

// Create shared project
router.post('/projects', auth, async (req, res) => {
  try {
    const { name, description, settings } = req.body;
    const db = req.app.locals.db;
    
    const result = await db.query(
      `INSERT INTO shared_projects (name, description, settings, owner_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW())
       RETURNING *`,
      [name, description, JSON.stringify(settings), req.user.id]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating shared project:', error);
    res.status(500).json({ error: 'Failed to create shared project' });
  }
});

// Get activity feed
router.get('/activities', auth, async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const db = req.app.locals.db;
    
    const result = await db.query(`
      SELECT 
        ca.*,
        u.name as user_name,
        u.email as user_email
      FROM collaboration_activities ca
      JOIN users u ON ca.user_id = u.id
      WHERE ca.team_id = (
        SELECT team_id FROM team_members WHERE user_id = $1 LIMIT 1
      )
      ORDER BY ca.created_at DESC
      LIMIT $2 OFFSET $3
    `, [req.user.id, limit, offset]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({ error: 'Failed to fetch activities' });
  }
});

// Add collaboration activity
router.post('/activities', auth, async (req, res) => {
  try {
    const { activity_type, description, metadata } = req.body;
    const db = req.app.locals.db;
    
    // Get user's team_id
    const teamResult = await db.query(
      'SELECT team_id FROM team_members WHERE user_id = $1 LIMIT 1',
      [req.user.id]
    );
    
    if (teamResult.rows.length === 0) {
      return res.status(400).json({ error: 'User not part of any team' });
    }
    
    const result = await db.query(
      `INSERT INTO collaboration_activities (activity_type, description, metadata, user_id, team_id, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING *`,
      [activity_type, description, JSON.stringify(metadata), req.user.id, teamResult.rows[0].team_id]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating activity:', error);
    res.status(500).json({ error: 'Failed to create activity' });
  }
});

module.exports = router;
