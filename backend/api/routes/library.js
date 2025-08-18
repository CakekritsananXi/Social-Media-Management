
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Get assets
router.get('/assets', auth, async (req, res) => {
  try {
    const { folder_id, type, limit = 50, offset = 0 } = req.query;
    const db = req.app.locals.db;
    
    let query = `
      SELECT 
        a.*,
        af.name as folder_name
      FROM assets a
      LEFT JOIN asset_folders af ON a.folder_id = af.id
      WHERE a.user_id = $1
    `;
    
    const params = [req.user.id];
    let paramIndex = 2;
    
    if (folder_id) {
      query += ` AND a.folder_id = $${paramIndex}`;
      params.push(folder_id);
      paramIndex++;
    }
    
    if (type) {
      query += ` AND a.type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }
    
    query += ` ORDER BY a.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);
    
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching assets:', error);
    res.status(500).json({ error: 'Failed to fetch assets' });
  }
});

// Get asset folders
router.get('/folders', auth, async (req, res) => {
  try {
    const db = req.app.locals.db;
    
    const result = await db.query(`
      SELECT 
        af.*,
        COUNT(a.id) as asset_count
      FROM asset_folders af
      LEFT JOIN assets a ON af.id = a.folder_id
      WHERE af.user_id = $1
      GROUP BY af.id
      ORDER BY af.name ASC
    `, [req.user.id]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching folders:', error);
    res.status(500).json({ error: 'Failed to fetch folders' });
  }
});

// Create asset folder
router.post('/folders', auth, async (req, res) => {
  try {
    const { name, parent_id } = req.body;
    const db = req.app.locals.db;
    
    const result = await db.query(
      `INSERT INTO asset_folders (name, parent_id, user_id, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())
       RETURNING *`,
      [name, parent_id, req.user.id]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating folder:', error);
    res.status(500).json({ error: 'Failed to create folder' });
  }
});

// Upload asset
router.post('/assets', auth, async (req, res) => {
  try {
    const { name, type, file_url, file_size, metadata, folder_id, tags } = req.body;
    const db = req.app.locals.db;
    
    const result = await db.query(
      `INSERT INTO assets (name, type, file_url, file_size, metadata, folder_id, tags, user_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
       RETURNING *`,
      [name, type, file_url, file_size, JSON.stringify(metadata), folder_id, tags, req.user.id]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error uploading asset:', error);
    res.status(500).json({ error: 'Failed to upload asset' });
  }
});

// Update asset
router.put('/assets/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, tags, folder_id } = req.body;
    const db = req.app.locals.db;
    
    const result = await db.query(
      `UPDATE assets 
       SET name = $1, tags = $2, folder_id = $3, updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [name, tags, folder_id, id, req.user.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Asset not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating asset:', error);
    res.status(500).json({ error: 'Failed to update asset' });
  }
});

// Delete asset
router.delete('/assets/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const db = req.app.locals.db;
    
    const result = await db.query(
      'DELETE FROM assets WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Asset not found' });
    }
    
    res.json({ message: 'Asset deleted successfully' });
  } catch (error) {
    console.error('Error deleting asset:', error);
    res.status(500).json({ error: 'Failed to delete asset' });
  }
});

module.exports = router;
