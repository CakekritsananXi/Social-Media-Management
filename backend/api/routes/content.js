import express from 'express';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { query, validationResult } from 'express-validator';

const router = express.Router();

// Validation middleware for filtering and pagination
const validateContent = [
  query('platform').optional().isIn(['facebook', 'twitter', 'linkedin', 'instagram', 'tiktok']),
  query('status').optional().isIn(['draft', 'scheduled', 'published', 'archived']),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('offset').optional().isInt({ min: 0 }),
  query('search').optional().isString(),
];

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Get all content with filtering and pagination
router.get('/', authenticateToken, validateContent, handleValidationErrors, async (req, res) => {
  try {
    const { platform, status, limit = 20, offset = 0, search } = req.query;
    const userId = req.user.id; // Assuming userId is available from authenticateToken middleware

    let whereClause = 'WHERE user_id = ?';
    let params = [userId];

    if (platform) {
      whereClause += ' AND platform = ?';
      params.push(platform);
    }

    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      whereClause += ' AND (title LIKE ? OR content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    // Placeholder for actual database queries. In a real app, you'd use a DB library like 'mysql2' or 'pg'.
    // The following are mock data and logic for demonstration.
    const mockContent = [
      {
        id: 1,
        title: 'AI in 2024: What to Expect',
        content: 'The future of AI looks promising...',
        platform: 'linkedin',
        status: 'published',
        scheduled_for: null,
        created_at: new Date('2023-10-26T10:00:00Z').toISOString(),
        updated_at: new Date('2023-10-26T12:00:00Z').toISOString(),
        engagement_metrics: { likes: 45, shares: 12, comments: 8 },
        ai_generated: true,
        content_pillars: ['thought-leadership', 'technology'],
        user_id: userId,
      },
      {
        id: 2,
        title: 'Remote Work Best Practices',
        content: 'Working from home has become the new normal...',
        platform: 'twitter',
        status: 'scheduled',
        scheduled_for: new Date(Date.now() + 86400000).toISOString(), // 24 hours from now
        created_at: new Date('2023-10-25T09:00:00Z').toISOString(),
        updated_at: new Date('2023-10-25T09:00:00Z').toISOString(),
        engagement_metrics: null,
        ai_generated: false,
        content_pillars: ['productivity', 'workplace-culture'],
        user_id: userId,
      }
    ];

    // Filtering based on query parameters
    let filteredContent = mockContent.filter(item => item.user_id === userId); // Ensure content belongs to the user

    if (platform) {
      filteredContent = filteredContent.filter(item => item.platform === platform);
    }

    if (status) {
      filteredContent = filteredContent.filter(item => item.status === status);
    }

    if (search) {
      filteredContent = filteredContent.filter(item =>
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.content.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Pagination
    const paginatedContent = filteredContent.slice(offset, offset + limit);

    res.json({
      data: paginatedContent,
      pagination: {
        total: filteredContent.length,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: offset + limit < filteredContent.length
      }
    });
  } catch (error) {
    console.error('Error fetching content:', error);
    res.status(500).json({
      error: 'Failed to fetch content',
      code: 'FETCH_ERROR'
    });
  }
});

// Create new content
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, content, platform, scheduled_for, content_pillars, ai_prompt } = req.body;
    const userId = req.user.id; // Assuming userId is available from authenticateToken middleware

    if (!title || !content || !platform) {
      return res.status(400).json({
        error: 'Title, content, and platform are required',
        code: 'MISSING_FIELDS'
      });
    }

    // Mock content creation - In a real app, this would insert into a database.
    const newContent = {
      id: Date.now(), // Simple ID generation for mock
      title,
      content,
      platform,
      status: scheduled_for ? 'scheduled' : 'draft',
      scheduled_for,
      content_pillars: content_pillars || [],
      ai_generated: !!ai_prompt,
      ai_prompt,
      user_id: userId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      engagement_metrics: null // Initialize engagement metrics
    };

    res.status(201).json({
      message: 'Content created successfully',
      data: newContent
    });
  } catch (error) {
    console.error('Error creating content:', error);
    res.status(500).json({
      error: 'Failed to create content',
      code: 'CREATE_ERROR'
    });
  }
});

// Update content
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, platform, scheduled_for, status, content_pillars } = req.body;
    const userId = req.user.id; // Assuming userId is available from authenticateToken middleware

    // Mock update - In a real app, this would update a database record.
    const updatedContent = {
      id: parseInt(id),
      title,
      content,
      platform,
      status,
      scheduled_for,
      content_pillars,
      user_id: userId,
      updated_at: new Date().toISOString()
    };

    res.json({
      message: 'Content updated successfully',
      data: updatedContent
    });
  } catch (error) {
    console.error('Error updating content:', error);
    res.status(500).json({
      error: 'Failed to update content',
      code: 'UPDATE_ERROR'
    });
  }
});

// Delete content
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id; // Assuming userId is available from authenticateToken middleware

    // Mock deletion - In a real app, this would delete a record from the database.
    // For this mock, we just confirm the action.
    res.json({
      message: 'Content deleted successfully',
      id: parseInt(id)
    });
  } catch (error) {
    console.error('Error deleting content:', error);
    res.status(500).json({
      error: 'Failed to delete content',
      code: 'DELETE_ERROR'
    });
  }
});

// Generate AI content
router.post('/generate', authenticateToken, async (req, res) => {
  try {
    const { prompt, platform, content_type, tone, target_audience } = req.body;

    if (!prompt) {
      return res.status(400).json({
        error: 'Prompt is required',
        code: 'MISSING_PROMPT'
      });
    }

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      console.warn('OpenAI API key not configured, using mock response');
      
      // Fallback to mock response
      const variations = [
        {
          title: `${content_type || 'Post'} about ${prompt}`,
          content: `Here's an engaging ${content_type || 'post'} about ${prompt}. This content is optimized for ${platform || 'social media'} and targets ${target_audience || 'general audience'} with a ${tone || 'professional'} tone.`,
          hashtags: ['#innovation', '#technology', '#growth'],
          tone_analysis: {
            score: 0.8,
            primary_tone: tone || 'professional',
            engagement_prediction: 'high'
          }
        }
      ];

      return res.json({
        prompt,
        platform,
        variations,
        generated_at: new Date().toISOString(),
        mock: true
      });
    }

    // Use real OpenAI service
    const openAIService = (await import('../services/openAIService.js')).default;
    
    const result = await openAIService.generateContent(prompt, {
      platform,
      contentType: content_type,
      tone,
      targetAudience: target_audience
    });

    res.json({
      prompt,
      platform,
      ...result
    });
  } catch (error) {
    console.error('Error generating AI content:', error);
    res.status(500).json({
      error: 'Failed to generate content',
      code: 'AI_GENERATION_ERROR',
      details: error.message
    });
  }
});

// Publish content
// This endpoint requires specific roles (admin or editor)
router.post('/:id/publish', authenticateToken, requireRole(['admin', 'editor']), async (req, res) => {
  try {
    const { id } = req.params;
    const { platform_configs } = req.body; // Assuming platform_configs contains details for publishing

    // Mock publishing logic - replace with actual API calls to social media platforms
    const publishResult = {
      content_id: parseInt(id),
      published_at: new Date().toISOString(),
      platforms: {
        linkedin: { post_id: `li_${Date.now()}`, status: 'published' },
        twitter: { post_id: `tw_${Date.now()}`, status: 'published' }
      },
      total_reach: Math.floor(Math.random() * 5000),
      estimated_engagement: Math.floor(Math.random() * 200)
    };

    res.json({
      message: 'Content published successfully',
      data: publishResult
    });
  } catch (error) {
    console.error('Error publishing content:', error);
    res.status(500).json({
      error: 'Failed to publish content',
      code: 'PUBLISH_ERROR'
    });
  }
});

// Get content analytics
router.get('/:id/analytics', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { time_range = '7d' } = req.query; // Default to last 7 days

    // Mock analytics data - In a real scenario, this would fetch data from a database or analytics service.
    const analytics = {
      content_id: parseInt(id),
      time_range,
      engagement: {
        total_impressions: Math.floor(Math.random() * 10000),
        total_clicks: Math.floor(Math.random() * 500),
        total_likes: Math.floor(Math.random() * 200),
        total_shares: Math.floor(Math.random() * 50),
        total_comments: Math.floor(Math.random() * 30),
        engagement_rate: (Math.random() * 0.1).toFixed(3) // Random engagement rate between 0 and 0.1
      },
      performance_by_platform: {
        linkedin: { impressions: Math.floor(Math.random() * 5000), clicks: Math.floor(Math.random() * 200), engagement_rate: (Math.random() * 0.1).toFixed(3) },
        twitter: { impressions: Math.floor(Math.random() * 5000), clicks: Math.floor(Math.random() * 200), engagement_rate: (Math.random() * 0.1).toFixed(3) }
      },
      audience_insights: {
        top_demographics: ['25-34', '35-44'],
        top_locations: ['United States', 'Canada', 'United Kingdom'],
        peak_engagement_times: ['14:00', '16:00', '19:00']
      }
    };

    res.json(analytics);
  } catch (error) {
    console.error('Error fetching content analytics:', error);
    res.status(500).json({
      error: 'Failed to fetch analytics',
      code: 'ANALYTICS_ERROR'
    });
  }
});

export default router;
// Get content templates
router.get('/templates', authenticateToken, async (req, res) => {
  try {
    const { category, tags, isPublic } = req.query;
    const db = req.app.locals.db;

    let query = `
      SELECT ct.*, u.username as created_by_name
      FROM content_templates ct
      LEFT JOIN users u ON ct.created_by = u.id
      WHERE (ct.is_public = true OR ct.created_by = $1)
    `;
    
    const params = [req.user.id];
    let paramIndex = 2;

    if (category) {
      query += ` AND ct.category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }

    if (isPublic !== undefined) {
      query += ` AND ct.is_public = $${paramIndex}`;
      params.push(isPublic === 'true');
      paramIndex++;
    }

    query += ' ORDER BY ct.created_at DESC';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching content templates:', error);
    res.status(500).json({ error: 'Failed to fetch content templates' });
  }
});

// Create content template
router.post('/templates', authenticateToken, async (req, res) => {
  try {
    const { 
      name, 
      description, 
      category, 
      content, 
      platforms, 
      tags, 
      isPublic 
    } = req.body;
    const db = req.app.locals.db;

    if (!name || !content) {
      return res.status(400).json({ error: 'Name and content are required' });
    }

    const result = await db.query(
      `INSERT INTO content_templates 
       (name, description, category, content, platforms, tags, is_public, created_by, created_at, updated_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()) 
       RETURNING *`,
      [
        name,
        description || '',
        category || 'general',
        content,
        JSON.stringify(platforms || []),
        JSON.stringify(tags || []),
        isPublic || false,
        req.user.id
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating content template:', error);
    res.status(500).json({ error: 'Failed to create content template' });
  }
});

// Use content template
router.post('/templates/use', authenticateToken, async (req, res) => {
  try {
    const { templateId } = req.body;
    const db = req.app.locals.db;

    if (!templateId) {
      return res.status(400).json({ error: 'Template ID is required' });
    }

    // Get template
    const templateResult = await db.query(
      'SELECT * FROM content_templates WHERE id = $1 AND (is_public = true OR created_by = $2)',
      [templateId, req.user.id]
    );

    if (templateResult.rows.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const template = templateResult.rows[0];

    // Update usage count
    await db.query(
      'UPDATE content_templates SET usage_count = usage_count + 1 WHERE id = $1',
      [templateId]
    );

    res.json({
      message: 'Template ready to use',
      template: {
        id: template.id,
        name: template.name,
        content: template.content,
        platforms: JSON.parse(template.platforms || '[]'),
        tags: JSON.parse(template.tags || '[]')
      }
    });
  } catch (error) {
    console.error('Error using content template:', error);
    res.status(500).json({ error: 'Failed to use content template' });
  }
});
