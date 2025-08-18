const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

// Get analytics overview
router.get('/overview', authenticateToken, async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    const db = req.app.locals.db;

    // Calculate date range
    const daysBack = timeframe === '7d' ? 7 : timeframe === '90d' ? 90 : 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    // Get total metrics
    const metricsQuery = `
      SELECT 
        a.platform,
        SUM(CASE WHEN a.metric_type = 'likes' THEN a.metric_value ELSE 0 END) as total_likes,
        SUM(CASE WHEN a.metric_type = 'shares' THEN a.metric_value ELSE 0 END) as total_shares,
        SUM(CASE WHEN a.metric_type = 'comments' THEN a.metric_value ELSE 0 END) as total_comments,
        SUM(CASE WHEN a.metric_type = 'views' THEN a.metric_value ELSE 0 END) as total_views,
        COUNT(DISTINCT a.content_id) as content_count
      FROM analytics a
      JOIN content c ON a.content_id = c.id
      WHERE c.user_id = $1 AND a.date_recorded >= $2
      GROUP BY a.platform
    `;

    const metricsResult = await db.query(metricsQuery, [req.user.id, startDate]);

    // Get content performance
    const performanceQuery = `
      SELECT 
        c.id,
        c.title,
        c.platform,
        c.published_date,
        SUM(CASE WHEN a.metric_type = 'likes' THEN a.metric_value ELSE 0 END) as likes,
        SUM(CASE WHEN a.metric_type = 'shares' THEN a.metric_value ELSE 0 END) as shares,
        SUM(CASE WHEN a.metric_type = 'comments' THEN a.metric_value ELSE 0 END) as comments,
        SUM(CASE WHEN a.metric_type = 'views' THEN a.metric_value ELSE 0 END) as views
      FROM content c
      LEFT JOIN analytics a ON c.id = a.content_id
      WHERE c.user_id = $1 AND c.published_date >= $2
      GROUP BY c.id, c.title, c.platform, c.published_date
      ORDER BY (
        SUM(CASE WHEN a.metric_type = 'likes' THEN a.metric_value ELSE 0 END) +
        SUM(CASE WHEN a.metric_type = 'shares' THEN a.metric_value ELSE 0 END) * 2 +
        SUM(CASE WHEN a.metric_type = 'comments' THEN a.metric_value ELSE 0 END) * 3
      ) DESC
      LIMIT 10
    `;

    const performanceResult = await db.query(performanceQuery, [req.user.id, startDate]);

    res.json({
      overview: metricsResult.rows,
      topContent: performanceResult.rows,
      timeframe
    });
  } catch (error) {
    console.error('Error fetching analytics overview:', error);
    res.status(500).json({ error: 'Failed to fetch analytics overview' });
  }
});

// Get detailed analytics data
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { platform, metric_type, start_date, end_date, content_id } = req.query;
    const db = req.app.locals.db;

    let query = `
      SELECT 
        a.*,
        c.title,
        c.platform as content_platform,
        c.published_date,
        cp.name as pillar_name
      FROM analytics a 
      JOIN content c ON a.content_id = c.id 
      LEFT JOIN content_pillars cp ON c.pillar_id = cp.id
      WHERE c.user_id = $1
    `;

    const params = [req.user.id];
    let paramIndex = 2;

    if (platform) {
      query += ` AND a.platform = $${paramIndex}`;
      params.push(platform);
      paramIndex++;
    }

    if (metric_type) {
      query += ` AND a.metric_type = $${paramIndex}`;
      params.push(metric_type);
      paramIndex++;
    }

    if (content_id) {
      query += ` AND a.content_id = $${paramIndex}`;
      params.push(content_id);
      paramIndex++;
    }

    if (start_date) {
      query += ` AND a.date_recorded >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }

    if (end_date) {
      query += ` AND a.date_recorded <= $${paramIndex}`;
      params.push(end_date);
      paramIndex++;
    }

    query += ' ORDER BY a.date_recorded DESC';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics data' });
  }
});

// Get sentiment analysis
router.get('/sentiment', authenticateToken, async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    const SentimentService = require('../services/sentimentService');
    const sentimentService = new SentimentService();

    const sentimentData = await sentimentService.analyzeTrends(timeframe);
    res.json(sentimentData);
  } catch (error) {
    console.error('Error fetching sentiment analysis:', error);
    res.status(500).json({ error: 'Failed to fetch sentiment analysis' });
  }
});

// Monitor brand mentions
router.get('/sentiment/mentions', authenticateToken, async (req, res) => {
  try {
    const { brand, platforms } = req.query;
    const SentimentService = require('../services/sentimentService');
    const sentimentService = new SentimentService();

    if (!brand) {
      return res.status(400).json({ error: 'Brand name is required' });
    }

    const platformArray = platforms ? platforms.split(',') : ['twitter', 'facebook', 'linkedin'];
    const mentions = await sentimentService.monitorBrandMentions(brand, platformArray);
    
    res.json(mentions);
  } catch (error) {
    console.error('Error monitoring brand mentions:', error);
    res.status(500).json({ error: 'Failed to monitor brand mentions' });
  }
});

// Track competitor sentiment
router.get('/sentiment/competitors', authenticateToken, async (req, res) => {
  try {
    const { competitors, timeframe = '24h' } = req.query;
    const SentimentService = require('../services/sentimentService');
    const sentimentService = new SentimentService();

    if (!competitors) {
      return res.status(400).json({ error: 'Competitors list is required' });
    }

    const competitorArray = JSON.parse(competitors);
    const competitorData = await sentimentService.trackCompetitorSentiment(competitorArray, timeframe);
    
    res.json(competitorData);
  } catch (error) {
    console.error('Error tracking competitor sentiment:', error);
    res.status(500).json({ error: 'Failed to track competitor sentiment' });
  }
});

// Crisis detection
router.get('/sentiment/alerts', authenticateToken, async (req, res) => {
  try {
    const SentimentService = require('../services/sentimentService');
    const sentimentService = new SentimentService();

    // Get recent mentions (this would come from your mentions database)
    const recentMentions = []; // Mock data
    const alerts = await sentimentService.detectCrisis(recentMentions);
    
    res.json({ alerts });
  } catch (error) {
    console.error('Error detecting crisis:', error);
    res.status(500).json({ error: 'Failed to detect crisis' });
  }
});

// Get content predictions
router.get('/predictions', authenticateToken, async (req, res) => {
  try {
    const { content_type, platform } = req.query;
    const db = req.app.locals.db;

    // This would use ML to predict content performance
    // For now, return mock predictions
    const mockPredictions = {
      predicted_engagement: {
        likes: 150,
        shares: 25,
        comments: 40,
        confidence: 0.82
      },
      optimal_posting_time: {
        day: 'Tuesday',
        hour: 14,
        timezone: 'UTC'
      },
      content_suggestions: [
        'Add trending hashtags',
        'Include visual content',
        'Ask a question to encourage engagement'
      ],
      similar_content_performance: [
        { id: 1, title: 'Similar post 1', engagement_score: 85 },
        { id: 2, title: 'Similar post 2', engagement_score: 72 }
      ]
    };

    res.json(mockPredictions);
  } catch (error) {
    console.error('Error fetching predictions:', error);
    res.status(500).json({ error: 'Failed to fetch predictions' });
  }
});

// Create analytics entry
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { content_id, platform, metric_type, metric_value, date_recorded, metadata } = req.body;
    const db = req.app.locals.db;

    // Verify content belongs to user
    const contentCheck = await db.query(
      'SELECT id FROM content WHERE id = $1 AND user_id = $2',
      [content_id, req.user.id]
    );

    if (contentCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Content not found' });
    }

    const result = await db.query(
      `INSERT INTO analytics (content_id, platform, metric_type, metric_value, date_recorded, metadata, created_at) 
       VALUES ($1, $2, $3, $4, $5, $6, NOW()) 
       RETURNING *`,
      [content_id, platform, metric_type, metric_value, date_recorded || new Date(), JSON.stringify(metadata || {})]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating analytics entry:', error);
    res.status(500).json({ error: 'Failed to create analytics entry' });
  }
});

// Export analytics data
router.get('/export', authenticateToken, async (req, res) => {
  try {
    const { format = 'json', start_date, end_date } = req.query;
    const db = req.app.locals.db;

    let query = `
      SELECT 
        c.title,
        c.platform,
        c.published_date,
        a.metric_type,
        a.metric_value,
        a.date_recorded,
        cp.name as pillar_name
      FROM analytics a
      JOIN content c ON a.content_id = c.id
      LEFT JOIN content_pillars cp ON c.pillar_id = cp.id
      WHERE c.user_id = $1
    `;

    const params = [req.user.id];
    let paramIndex = 2;

    if (start_date) {
      query += ` AND a.date_recorded >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }

    if (end_date) {
      query += ` AND a.date_recorded <= $${paramIndex}`;
      params.push(end_date);
      paramIndex++;
    }

    query += ' ORDER BY a.date_recorded DESC';

    const result = await db.query(query, params);

    if (format === 'csv') {
      // Convert to CSV format
      const csv = [
        'Title,Platform,Published Date,Metric Type,Metric Value,Date Recorded,Pillar',
        ...result.rows.map(row => 
          `"${row.title}","${row.platform}","${row.published_date}","${row.metric_type}","${row.metric_value}","${row.date_recorded}","${row.pillar_name || ''}"`
        )
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="analytics-export.csv"');
      return res.send(csv);
    }

    res.json({
      data: result.rows,
      exported_at: new Date().toISOString(),
      total_records: result.rows.length
    });
  } catch (error) {
    console.error('Error exporting analytics:', error);
    res.status(500).json({ error: 'Failed to export analytics data' });
  }
});

module.exports = router;