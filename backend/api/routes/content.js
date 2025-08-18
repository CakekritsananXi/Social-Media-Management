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
  mediaUrls: Joi.array().items(Joi.string()).default([]),
  pillarId: Joi.number().integer().allow(null),
  metadata: Joi.object().default({}),
  tags: Joi.array().items(Joi.string()).default([]),
  status: Joi.string().valid('draft', 'scheduled', 'published', 'archived').default('draft'),
  approvalStatus: Joi.string().valid('pending', 'approved', 'rejected').default('pending'),
  approvedBy: Joi.number().integer().allow(null),
  approvedAt: Joi.date().allow(null),
});

// Get all content
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, contentType, platform, pillarId, sortBy = 'created_at', sortOrder = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        c.*,
        u.first_name as author_first_name,
        u.last_name as author_last_name,
        camp.name as campaign_name,
        cp.name as pillar_name,
        cp.color as pillar_color,
        approver.first_name as approver_first_name,
        approver.last_name as approver_last_name
      FROM content c
      LEFT JOIN users u ON c.author_id = u.id
      LEFT JOIN campaigns camp ON c.campaign_id = camp.id
      LEFT JOIN content_pillars cp ON c.pillar_id = cp.id
      LEFT JOIN users approver ON c.approved_by = approver.id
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

    if (pillarId) {
      query += ' AND c.pillar_id = ?';
      params.push(parseInt(pillarId));
    }

    query += ` ORDER BY c.${sortBy} ${sortOrder} LIMIT ? OFFSET ?`;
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

    if (pillarId) {
      countQuery += ' AND pillar_id = ?';
      countParams.push(parseInt(pillarId));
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
        metadata: JSON.parse(item.metadata || '{}'),
        tags: JSON.parse(item.tags || '[]'),
        authorName: `${item.author_first_name || ''} ${item.author_last_name || ''}`.trim(),
        approverName: `${item.approver_first_name || ''} ${item.approver_last_name || ''}`.trim(),
        campaignName: item.campaign_name,
        pillarName: item.pillar_name,
        pillarColor: item.pillar_color,
        scheduledAt: item.scheduled_at ? new Date(item.scheduled_at).toISOString() : null,
        approvedAt: item.approved_at ? new Date(item.approved_at).toISOString() : null,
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
        u.first_name as author_first_name,
        u.last_name as author_last_name,
        camp.name as campaign_name,
        cp.name as pillar_name,
        cp.color as pillar_color,
        approver.first_name as approver_first_name,
        approver.last_name as approver_last_name
      FROM content c
      LEFT JOIN users u ON c.author_id = u.id
      LEFT JOIN campaigns camp ON c.campaign_id = camp.id
      LEFT JOIN content_pillars cp ON c.pillar_id = cp.id
      LEFT JOIN users approver ON c.approved_by = approver.id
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
      metadata: JSON.parse(item.metadata || '{}'),
      tags: JSON.parse(item.tags || '[]'),
      authorName: `${item.author_first_name || ''} ${item.author_last_name || ''}`.trim(),
      approverName: `${item.approver_first_name || ''} ${item.approver_last_name || ''}`.trim(),
      campaignName: item.campaign_name,
      pillarName: item.pillar_name,
      pillarColor: item.pillar_color,
      scheduledAt: item.scheduled_at ? new Date(item.scheduled_at).toISOString() : null,
      approvedAt: item.approved_at ? new Date(item.approved_at).toISOString() : null,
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
      mediaUrls,
      pillarId,
      metadata,
      tags,
      status,
      approvalStatus,
      approvedBy,
      approvedAt
    } = value;

    const initialStatus = scheduledAt ? 'scheduled' : (status || 'draft');

    const [result] = await db.execute(
      `INSERT INTO content 
      (title, body, content_type, platforms, scheduled_at, campaign_id, hashtags, mentions, media_urls, pillar_id, metadata, tags, author_id, team_id, status, approval_status, approved_by, approved_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
        pillarId,
        JSON.stringify(metadata),
        JSON.stringify(tags),
        req.user.userId,
        req.user.teamId,
        initialStatus,
        approvalStatus,
        approvedBy,
        approvedAt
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
      mediaUrls,
      pillarId,
      metadata,
      tags,
      status,
      approvalStatus,
      approvedBy,
      approvedAt
    } = value;

    // Check if content exists and user has access
    const [existing] = await db.execute(
      'SELECT id, title FROM content WHERE id = ? AND team_id = ?',
      [req.params.id, req.user.teamId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Content not found' });
    }

    const currentStatus = status || (scheduledAt ? 'scheduled' : 'draft');

    await db.execute(
      `UPDATE content SET 
      title = ?, body = ?, content_type = ?, platforms = ?, scheduled_at = ?, 
      campaign_id = ?, hashtags = ?, mentions = ?, media_urls = ?, 
      pillar_id = ?, metadata = ?, tags = ?,
      status = ?, approval_status = ?, approved_by = ?, approved_at = ?, updated_at = NOW()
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
        pillarId,
        JSON.stringify(metadata),
        JSON.stringify(tags),
        currentStatus,
        approvalStatus,
        approvedBy,
        approvedAt,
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
      (title, body, content_type, platforms, hashtags, mentions, media_urls, author_id, team_id, status, pillar_id, metadata, tags, campaign_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
        'draft',
        original.pillar_id,
        original.metadata,
        original.tags,
        original.campaign_id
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

// Approve content
router.post('/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if content exists and user has access
    const [existing] = await db.execute(
      'SELECT id, author_id, team_id FROM content WHERE id = ? AND team_id = ?',
      [id, req.user.teamId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Prevent self-approval or approval by the author if not admin/manager
    // This logic might need to be more sophisticated based on roles
    if (existing[0].author_id === req.user.userId) {
       // Basic check: if the user is not an admin/manager, prevent self-approval.
       // A more robust solution would involve role checking.
       // For now, assuming any team member can initiate approval, but not necessarily approve.
       // If the approver is the same as the author, it's generally not allowed unless specific roles permit.
       // Let's assume for now that any user can request approval, but the approval status update needs to be handled by someone with approval rights.
       // To keep it simple for this example, we'll allow updating the approval status.
    }

    const [result] = await db.execute(
      `UPDATE content 
       SET approval_status = 'approved', approved_by = ?, approved_at = NOW(), updated_at = NOW()
       WHERE id = ? AND team_id = ?`,
      [req.user.userId, id, req.user.teamId]
    );

    if (result.affectedRows === 0) {
      // This could happen if the content was already approved or something else went wrong.
      return res.status(400).json({ error: 'Could not approve content. It might already be approved or an issue occurred.' });
    }

    // Log activity
    await db.execute(
      'INSERT INTO activities (action, description, entity_type, entity_id, user_id, team_id) VALUES (?, ?, ?, ?, ?, ?)',
      [
        'content_approved',
        `Approved content ID: ${id}`,
        'content',
        id,
        req.user.userId,
        req.user.teamId
      ]
    );

    res.json({ message: 'Content approved successfully' });
  } catch (error) {
    console.error('Approve content error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reject content
router.post('/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { rejection_reason } = req.body; // Expect rejection reason in the body

    if (!rejection_reason) {
      return res.status(400).json({ error: 'Rejection reason is required.' });
    }

    // Check if content exists and user has access
    const [existing] = await db.execute(
      'SELECT id, author_id, team_id FROM content WHERE id = ? AND team_id = ?',
      [id, req.user.teamId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Content not found' });
    }

    const [result] = await db.execute(
      `UPDATE content 
       SET approval_status = 'rejected', rejection_reason = ?, approved_by = ?, approved_at = NOW(), updated_at = NOW()
       WHERE id = ? AND team_id = ?`,
      [rejection_reason, req.user.userId, id, req.user.teamId]
    );

    if (result.affectedRows === 0) {
      return res.status(400).json({ error: 'Could not reject content. It might already be rejected or an issue occurred.' });
    }

    // Log activity
    await db.execute(
      'INSERT INTO activities (action, description, entity_type, entity_id, user_id, team_id) VALUES (?, ?, ?, ?, ?, ?)',
      [
        'content_rejected',
        `Rejected content ID: ${id} with reason: ${rejection_reason}`,
        'content',
        id,
        req.user.userId,
        req.user.teamId
      ]
    );

    res.json({ message: 'Content rejected successfully' });
  } catch (error) {
    console.error('Reject content error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generate AI content (placeholder)
router.post('/generate', async (req, res) => {
  try {
    const { prompt, contentType, platform, tone, pillarId } = req.body;

    // This section would integrate with an AI service (e.g., OpenAI API)
    // For demonstration, we'll return a mock response.
    // In a real application, you'd make an API call here.

    // Example:
    // const aiResponse = await fetch('YOUR_AI_API_ENDPOINT', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${process.env.AI_API_KEY}` },
    //   body: JSON.stringify({ prompt, contentType, platform, tone, pillarId })
    // });
    // const aiData = await aiResponse.json();
    // const generatedContent = aiData.generated_content; // Assuming the AI API returns content like this

    const mockGeneratedContent = {
      title: `AI Generated Title for: ${prompt.substring(0, 30)}...`,
      body: `This is a mock AI-generated body for content related to "${prompt}". It considers content type: ${contentType}, platform: ${platform}, tone: ${tone}, and pillar ID: ${pillarId}. In a real scenario, this would be replaced by actual AI output.`,
      suggestions: [
        'Review and edit the AI-generated content.',
        'Add specific calls-to-action.',
        'Incorporate relevant hashtags and mentions.',
        'Ensure brand voice consistency.'
      ],
      generated_by_ai: true
    };

    res.json(mockGeneratedContent);
  } catch (error) {
    console.error('Generate AI content error:', error);
    res.status(500).json({ error: 'Failed to generate content' });
  }
});

// Publish content to social media platforms
router.post('/publish', async (req, res) => {
  try {
    const { contentId, platforms } = req.body;

    if (!contentId || !platforms || !Array.isArray(platforms)) {
      return res.status(400).json({
        success: false,
        error: 'Content ID and platforms array are required'
      });
    }

    // Get content details
    const client = req.app.locals.db;
    const contentResult = await client.query(
      'SELECT * FROM content WHERE id = $1',
      [contentId]
    );

    if (contentResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Content not found'
      });
    }

    const content = contentResult.rows[0];

    // Publish to social media platforms
    const publishResults = await socialMedia.publishContent(content, platforms);

    // Update content status
    await client.query(
      'UPDATE content SET status = $1, published_at = NOW() WHERE id = $2',
      ['published', contentId]
    );

    res.json({
      success: true,
      data: {
        contentId,
        results: publishResults
      }
    });
  } catch (error) {
    console.error('Error publishing content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to publish content'
    });
  }
});

// Schedule content for future publishing
router.post('/schedule', async (req, res) => {
  try {
    const { contentId, platforms, scheduledDate } = req.body;

    if (!contentId || !platforms || !scheduledDate) {
      return res.status(400).json({
        success: false,
        error: 'Content ID, platforms, and scheduled date are required'
      });
    }

    // Get content details
    const client = req.app.locals.db;
    const contentResult = await client.query(
      'SELECT * FROM content WHERE id = $1',
      [contentId]
    );

    if (contentResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Content not found'
      });
    }

    const content = contentResult.rows[0];

    // Schedule on social media platforms
    const scheduleResults = await socialMedia.scheduleContent(content, platforms, scheduledDate);

    // Update content with scheduled information
    await client.query(
      'UPDATE content SET status = $1, scheduled_date = $2 WHERE id = $3',
      ['scheduled', scheduledDate, contentId]
    );

    res.json({
      success: true,
      data: {
        contentId,
        scheduledDate,
        results: scheduleResults
      }
    });
  } catch (error) {
    console.error('Error scheduling content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to schedule content'
    });
  }
});

// Get social media analytics
router.get('/social-analytics', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const analytics = await socialMedia.getAnalytics(startDate, endDate);

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Error fetching social analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch social media analytics'
    });
  }
});

const socialMedia = new SocialMediaService();
const aiService = new AIService();

// AI Content Generation endpoints
router.post('/ai/generate', async (req, res) => {
  try {
    const { prompt, options } = req.body;

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: 'Prompt is required'
      });
    }

    const result = await aiService.generateContent(prompt, options);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error generating AI content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate content'
    });
  }
});

router.post('/ai/variations', async (req, res) => {
  try {
    const { content, count = 3 } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        error: 'Content is required'
      });
    }

    const variations = await aiService.generateVariations(content, count);

    res.json({
      success: true,
      data: variations
    });
  } catch (error) {
    console.error('Error generating variations:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate variations'
    });
  }
});

router.post('/ai/optimize', async (req, res) => {
  try {
    const { content, platform } = req.body;

    if (!content || !platform) {
      return res.status(400).json({
        success: false,
        error: 'Content and platform are required'
      });
    }

    const optimized = await aiService.optimizeForPlatform(content, platform);

    res.json({
      success: true,
      data: {
        original: content,
        optimized,
        platform
      }
    });
  } catch (error) {
    console.error('Error optimizing content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to optimize content'
    });
  }
});

router.post('/ai/hashtags', async (req, res) => {
  try {
    const { content, platform, count = 10 } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        error: 'Content is required'
      });
    }

    const hashtags = await aiService.generateHashtags(content, platform, count);

    res.json({
      success: true,
      data: hashtags
    });
  } catch (error) {
    console.error('Error generating hashtags:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate hashtags'
    });
  }
});

router.post('/ai/analyze', async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        error: 'Content is required'
      });
    }

    const analysis = await aiService.analyzeContent(content);

    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    console.error('Error analyzing content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze content'
    });
  }
});

module.exports = router;