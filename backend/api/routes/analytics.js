
import express from 'express';
import db from '../config/database.js';
import { authenticateToken, requireTeamAccess } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireTeamAccess);

// Get analytics overview
router.get('/overview', async (req, res) => {
  try {
    const { timeRange = '30d' } = req.query;
    
    // Calculate date range
    const daysMap = { '24h': 1, '7d': 7, '30d': 30, '90d': 90 };
    const days = daysMap[timeRange] || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get total metrics
    const [totalMetrics] = await db.execute(`
      SELECT 
        metric_type,
        SUM(value) as total_value
      FROM analytics_data 
      WHERE team_id = ? AND date >= ?
      GROUP BY metric_type
    `, [req.user.teamId, startDate.toISOString().split('T')[0]]);

    // Get content performance
    const [contentPerformance] = await db.execute(`
      SELECT 
        c.id,
        c.title,
        c.content_type,
        c.platforms,
        SUM(CASE WHEN ad.metric_type = 'engagement' THEN ad.value ELSE 0 END) as engagement,
        SUM(CASE WHEN ad.metric_type = 'reach' THEN ad.value ELSE 0 END) as reach,
        SUM(CASE WHEN ad.metric_type = 'impressions' THEN ad.value ELSE 0 END) as impressions
      FROM content c
      LEFT JOIN analytics_data ad ON c.id = ad.content_id AND ad.date >= ?
      WHERE c.team_id = ? AND c.status = 'published'
      GROUP BY c.id
      ORDER BY engagement DESC
      LIMIT 10
    `, [startDate.toISOString().split('T')[0], req.user.teamId]);

    // Get daily metrics for chart
    const [dailyMetrics] = await db.execute(`
      SELECT 
        date,
        metric_type,
        SUM(value) as value
      FROM analytics_data 
      WHERE team_id = ? AND date >= ?
      GROUP BY date, metric_type
      ORDER BY date
    `, [req.user.teamId, startDate.toISOString().split('T')[0]]);

    // Platform breakdown
    const [platformMetrics] = await db.execute(`
      SELECT 
        platform,
        metric_type,
        SUM(value) as value
      FROM analytics_data 
      WHERE team_id = ? AND date >= ?
      GROUP BY platform, metric_type
    `, [req.user.teamId, startDate.toISOString().split('T')[0]]);

    res.json({
      overview: totalMetrics.reduce((acc, item) => {
        acc[item.metric_type] = item.total_value;
        return acc;
      }, {}),
      contentPerformance: contentPerformance.map(item => ({
        ...item,
        platforms: JSON.parse(item.platforms || '[]')
      })),
      dailyMetrics,
      platformMetrics,
      timeRange
    });
  } catch (error) {
    console.error('Analytics overview error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get content performance details
router.get('/content/:id', async (req, res) => {
  try {
    const { timeRange = '30d' } = req.query;
    
    const daysMap = { '24h': 1, '7d': 7, '30d': 30, '90d': 90 };
    const days = daysMap[timeRange] || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get content details
    const [content] = await db.execute(`
      SELECT c.*, u.first_name, u.last_name
      FROM content c
      LEFT JOIN users u ON c.author_id = u.id
      WHERE c.id = ? AND c.team_id = ?
    `, [req.params.id, req.user.teamId]);

    if (content.length === 0) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Get analytics data
    const [analytics] = await db.execute(`
      SELECT date, platform, metric_type, value
      FROM analytics_data 
      WHERE content_id = ? AND date >= ?
      ORDER BY date, platform, metric_type
    `, [req.params.id, startDate.toISOString().split('T')[0]]);

    const item = content[0];
    res.json({
      content: {
        ...item,
        platforms: JSON.parse(item.platforms || '[]'),
        hashtags: JSON.parse(item.hashtags || '[]'),
        authorName: `${item.first_name} ${item.last_name}`
      },
      analytics,
      timeRange
    });
  } catch (error) {
    console.error('Content analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get sentiment analysis data
router.get('/sentiment', async (req, res) => {
  try {
    const { timeRange = '30d' } = req.query;
    
    // Mock sentiment data - in a real app this would come from social media APIs
    const sentimentData = {
      overall: {
        positive: 65,
        neutral: 25,
        negative: 10
      },
      trends: [
        { date: '2024-01-01', positive: 60, neutral: 30, negative: 10 },
        { date: '2024-01-02', positive: 65, neutral: 25, negative: 10 },
        { date: '2024-01-03', positive: 70, neutral: 20, negative: 10 }
      ],
      mentions: [
        { platform: 'Twitter', count: 150, sentiment: 'positive' },
        { platform: 'Facebook', count: 89, sentiment: 'neutral' },
        { platform: 'Instagram', count: 234, sentiment: 'positive' }
      ]
    };

    res.json(sentimentData);
  } catch (error) {
    console.error('Sentiment analysis error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get content performance predictions
router.get('/predictions', async (req, res) => {
  try {
    // Mock prediction data - in a real app this would use ML models
    const predictions = {
      nextWeek: {
        engagement: { predicted: 2500, confidence: 0.85 },
        reach: { predicted: 15000, confidence: 0.78 },
        impressions: { predicted: 45000, confidence: 0.82 }
      },
      recommendations: [
        {
          type: 'timing',
          message: 'Post on Tuesday at 2 PM for 23% higher engagement',
          impact: 'high'
        },
        {
          type: 'content',
          message: 'Video content performs 45% better than images',
          impact: 'medium'
        },
        {
          type: 'hashtags',
          message: 'Using 5-7 hashtags increases reach by 15%',
          impact: 'medium'
        }
      ],
      trending: [
        { topic: '#SustainabilityTips', growth: '+125%' },
        { topic: '#WorkFromHome', growth: '+89%' },
        { topic: '#TechTrends', growth: '+67%' }
      ]
    };

    res.json(predictions);
  } catch (error) {
    console.error('Predictions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Record analytics data (for webhook integration)
router.post('/record', async (req, res) => {
  try {
    const { contentId, platform, metrics } = req.body;

    // Validate content belongs to team
    const [content] = await db.execute(
      'SELECT id FROM content WHERE id = ? AND team_id = ?',
      [contentId, req.user.teamId]
    );

    if (content.length === 0) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Insert analytics data
    const promises = Object.entries(metrics).map(([metricType, value]) => {
      return db.execute(
        'INSERT INTO analytics_data (content_id, platform, metric_type, value, date, team_id) VALUES (?, ?, ?, ?, CURDATE(), ?)',
        [contentId, platform, metricType, value, req.user.teamId]
      );
    });

    await Promise.all(promises);

    res.json({ message: 'Analytics data recorded successfully' });
  } catch (error) {
    console.error('Record analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
