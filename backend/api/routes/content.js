
import express from 'express';
import Joi from 'joi';
import db from '../config/database.js';
import { authenticateToken, requireTeamAccess } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);
router.use(requireTeamAccess);

// Validation schemas
const contentSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  body: Joi.string().allow(''),
  contentType: Joi.string().valid('post', 'story', 'reel', 'video', 'image').default('post'),
  platforms: Joi.array().items(Joi.string()).default([]),
  scheduledAt: Joi.date().iso().allow(null),
  campaignId: Joi.number().integer().allow(null),
  hashtags: Joi.array().items(Joi.string()).default([]),
  mentions: Joi.array().items(Joi.string()).default([]),
  mediaUrls: Joi.array().items(Joi.string()).default([])
});

// Get all content
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, contentType, platform } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        c.*,
        u.first_name,
        u.last_name,
        camp.name as campaign_name
      FROM content c
      LEFT JOIN users u ON c.author_id = u.id
      LEFT JOIN campaigns camp ON c.campaign_id = camp.id
      WHERE c.team_id = ?
    `;
    const params = [req.user.teamId];

    if (status) {
      query += ' AND c.status = ?';
      params.push(status);
    }

    if (contentType) {
      query += ' AND c.content_type = ?';
      params.push(contentType);
    }

    if (platform) {
      query += ' AND JSON_CONTAINS(c.platforms, ?)';
      params.push(JSON.stringify(platform));
    }

    query += ' ORDER BY c.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [content] = await db.execute(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM content WHERE team_id = ?';
    const countParams = [req.user.teamId];

    if (status) {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }

    if (contentType) {
      countQuery += ' AND content_type = ?';
      countParams.push(contentType);
    }

    if (platform) {
      countQuery += ' AND JSON_CONTAINS(platforms, ?)';
      countParams.push(JSON.stringify(platform));
    }

    const [countResult] = await db.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      content: content.map(item => ({
        ...item,
        platforms: JSON.parse(item.platforms || '[]'),
        hashtags: JSON.parse(item.hashtags || '[]'),
        mentions: JSON.parse(item.mentions || '[]'),
        mediaUrls: JSON.parse(item.media_urls || '[]'),
        engagementData: JSON.parse(item.engagement_data || '{}'),
        authorName: `${item.first_name} ${item.last_name}`,
        campaignName: item.campaign_name
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get content error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single content item
router.get('/:id', async (req, res) => {
  try {
    const [content] = await db.execute(
      `SELECT 
        c.*,
        u.first_name,
        u.last_name,
        camp.name as campaign_name
      FROM content c
      LEFT JOIN users u ON c.author_id = u.id
      LEFT JOIN campaigns camp ON c.campaign_id = camp.id
      WHERE c.id = ? AND c.team_id = ?`,
      [req.params.id, req.user.teamId]
    );

    if (content.length === 0) {
      return res.status(404).json({ error: 'Content not found' });
    }

    const item = content[0];
    res.json({
      ...item,
      platforms: JSON.parse(item.platforms || '[]'),
      hashtags: JSON.parse(item.hashtags || '[]'),
      mentions: JSON.parse(item.mentions || '[]'),
      mediaUrls: JSON.parse(item.media_urls || '[]'),
      engagementData: JSON.parse(item.engagement_data || '{}'),
      authorName: `${item.first_name} ${item.last_name}`,
      campaignName: item.campaign_name
    });
  } catch (error) {
    console.error('Get content error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create content
router.post('/', async (req, res) => {
  try {
    const { error, value } = contentSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const {
      title,
      body,
      contentType,
      platforms,
      scheduledAt,
      campaignId,
      hashtags,
      mentions,
      mediaUrls
    } = value;

    const [result] = await db.execute(
      `INSERT INTO content 
      (title, body, content_type, platforms, scheduled_at, campaign_id, hashtags, mentions, media_urls, author_id, team_id, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        body,
        contentType,
        JSON.stringify(platforms),
        scheduledAt,
        campaignId,
        JSON.stringify(hashtags),
        JSON.stringify(mentions),
        JSON.stringify(mediaUrls),
        req.user.userId,
        req.user.teamId,
        scheduledAt ? 'scheduled' : 'draft'
      ]
    );

    // Log activity
    await db.execute(
      'INSERT INTO activities (action, description, entity_type, entity_id, user_id, team_id) VALUES (?, ?, ?, ?, ?, ?)',
      [
        'content_created',
        `Created content: ${title}`,
        'content',
        result.insertId,
        req.user.userId,
        req.user.teamId
      ]
    );

    res.status(201).json({
      id: result.insertId,
      message: 'Content created successfully'
    });
  } catch (error) {
    console.error('Create content error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update content
router.put('/:id', async (req, res) => {
  try {
    const { error, value } = contentSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const {
      title,
      body,
      contentType,
      platforms,
      scheduledAt,
      campaignId,
      hashtags,
      mentions,
      mediaUrls
    } = value;

    // Check if content exists and user has access
    const [existing] = await db.execute(
      'SELECT id FROM content WHERE id = ? AND team_id = ?',
      [req.params.id, req.user.teamId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Content not found' });
    }

    await db.execute(
      `UPDATE content SET 
      title = ?, body = ?, content_type = ?, platforms = ?, scheduled_at = ?, 
      campaign_id = ?, hashtags = ?, mentions = ?, media_urls = ?, 
      status = ?, updated_at = NOW()
      WHERE id = ? AND team_id = ?`,
      [
        title,
        body,
        contentType,
        JSON.stringify(platforms),
        scheduledAt,
        campaignId,
        JSON.stringify(hashtags),
        JSON.stringify(mentions),
        JSON.stringify(mediaUrls),
        scheduledAt ? 'scheduled' : 'draft',
        req.params.id,
        req.user.teamId
      ]
    );

    // Log activity
    await db.execute(
      'INSERT INTO activities (action, description, entity_type, entity_id, user_id, team_id) VALUES (?, ?, ?, ?, ?, ?)',
      [
        'content_updated',
        `Updated content: ${title}`,
        'content',
        req.params.id,
        req.user.userId,
        req.user.teamId
      ]
    );

    res.json({ message: 'Content updated successfully' });
  } catch (error) {
    console.error('Update content error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete content
router.delete('/:id', async (req, res) => {
  try {
    // Check if content exists and user has access
    const [existing] = await db.execute(
      'SELECT title FROM content WHERE id = ? AND team_id = ?',
      [req.params.id, req.user.teamId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Content not found' });
    }

    await db.execute(
      'DELETE FROM content WHERE id = ? AND team_id = ?',
      [req.params.id, req.user.teamId]
    );

    // Log activity
    await db.execute(
      'INSERT INTO activities (action, description, entity_type, entity_id, user_id, team_id) VALUES (?, ?, ?, ?, ?, ?)',
      [
        'content_deleted',
        `Deleted content: ${existing[0].title}`,
        'content',
        req.params.id,
        req.user.userId,
        req.user.teamId
      ]
    );

    res.json({ message: 'Content deleted successfully' });
  } catch (error) {
    console.error('Delete content error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Duplicate content
router.post('/:id/duplicate', async (req, res) => {
  try {
    const [content] = await db.execute(
      'SELECT * FROM content WHERE id = ? AND team_id = ?',
      [req.params.id, req.user.teamId]
    );

    if (content.length === 0) {
      return res.status(404).json({ error: 'Content not found' });
    }

    const original = content[0];
    const [result] = await db.execute(
      `INSERT INTO content 
      (title, body, content_type, platforms, hashtags, mentions, media_urls, author_id, team_id, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        `${original.title} (Copy)`,
        original.body,
        original.content_type,
        original.platforms,
        original.hashtags,
        original.mentions,
        original.media_urls,
        req.user.userId,
        req.user.teamId,
        'draft'
      ]
    );

    res.status(201).json({
      id: result.insertId,
      message: 'Content duplicated successfully'
    });
  } catch (error) {
    console.error('Duplicate content error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
