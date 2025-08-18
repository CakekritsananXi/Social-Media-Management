import express from 'express';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Generate hashtags for content
router.post('/hashtags', authenticateToken, async (req, res) => {
  try {
    const { content, platform = 'general', count = 10 } = req.body;

    if (!content) {
      return res.status(400).json({
        error: 'Content is required',
        code: 'MISSING_CONTENT'
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      // Mock hashtag generation
      const mockHashtags = ['#content', '#marketing', '#social', '#business', '#growth'];
      return res.json({
        hashtags: mockHashtags.slice(0, count),
        mock: true
      });
    }

    const openAIService = (await import('../services/openAIService.js')).default;
    const hashtags = await openAIService.generateHashtags(content, platform, count);

    res.json({ hashtags });
  } catch (error) {
    console.error('Error generating hashtags:', error);
    res.status(500).json({
      error: 'Failed to generate hashtags',
      code: 'HASHTAG_GENERATION_ERROR'
    });
  }
});

// Analyze sentiment of content
router.post('/sentiment', authenticateToken, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        error: 'Text is required',
        code: 'MISSING_TEXT'
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      // Mock sentiment analysis
      return res.json({
        score: 0.7,
        emotion: 'positive',
        confidence: 0.85,
        explanation: 'Content appears positive and engaging',
        mock: true
      });
    }

    const openAIService = (await import('../services/openAIService.js')).default;
    const sentiment = await openAIService.analyzeSentiment(text);

    res.json(sentiment);
  } catch (error) {
    console.error('Error analyzing sentiment:', error);
    res.status(500).json({
      error: 'Failed to analyze sentiment',
      code: 'SENTIMENT_ANALYSIS_ERROR'
    });
  }
});

// Predict optimal posting time
router.post('/optimal-time', authenticateToken, async (req, res) => {
  try {
    const { content_type, platform, audience_data = {} } = req.body;

    if (!content_type || !platform) {
      return res.status(400).json({
        error: 'Content type and platform are required',
        code: 'MISSING_PARAMETERS'
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      // Mock optimal time prediction
      return res.json({
        optimal_times: ['14:00', '16:00', '19:00'],
        timezone: 'EST',
        reasoning: 'Based on general best practices for ' + platform,
        mock: true
      });
    }

    const openAIService = (await import('../services/openAIService.js')).default;
    const prediction = await openAIService.predictOptimalPostTime(content_type, platform, audience_data);

    res.json(prediction);
  } catch (error) {
    console.error('Error predicting optimal time:', error);
    res.status(500).json({
      error: 'Failed to predict optimal posting time',
      code: 'TIME_PREDICTION_ERROR'
    });
  }
});

// Optimize content for different platforms
router.post('/optimize', authenticateToken, async (req, res) => {
  try {
    const { content, from_platform, to_platform } = req.body;

    if (!content || !from_platform || !to_platform) {
      return res.status(400).json({
        error: 'Content, from_platform, and to_platform are required',
        code: 'MISSING_PARAMETERS'
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      // Mock optimization
      return res.json({
        optimized_content: `${content} (optimized for ${to_platform})`,
        platform: to_platform,
        changes_made: [`Adapted from ${from_platform} to ${to_platform} format`],
        generated_at: new Date().toISOString(),
        mock: true
      });
    }

    const openAIService = (await import('../services/openAIService.js')).default;
    const optimization = await openAIService.optimizeContentForPlatform(content, from_platform, to_platform);

    res.json(optimization);
  } catch (error) {
    console.error('Error optimizing content:', error);
    res.status(500).json({
      error: 'Failed to optimize content',
      code: 'OPTIMIZATION_ERROR'
    });
  }
});

// Content performance prediction
router.post('/predict-performance', authenticateToken, async (req, res) => {
  try {
    const { content, platform, scheduled_time, historical_data = {} } = req.body;

    if (!content || !platform) {
      return res.status(400).json({
        error: 'Content and platform are required',
        code: 'MISSING_PARAMETERS'
      });
    }

    // Mock performance prediction (would use ML model in production)
    const baseScore = Math.random() * 0.5 + 0.3; // 0.3 to 0.8
    const timeBonus = scheduled_time && ['14:00', '16:00', '19:00'].includes(scheduled_time.split('T')[1]?.substring(0, 5)) ? 0.1 : 0;
    const platformMultiplier = {
      'linkedin': 1.2,
      'twitter': 1.0,
      'instagram': 1.1,
      'facebook': 0.9,
      'tiktok': 1.3
    };

    const predictedScore = Math.min((baseScore + timeBonus) * (platformMultiplier[platform] || 1.0), 1.0);

    res.json({
      predicted_engagement_score: predictedScore,
      confidence: 0.75,
      factors: {
        content_quality: baseScore,
        timing_bonus: timeBonus,
        platform_factor: platformMultiplier[platform] || 1.0
      },
      recommendations: [
        predictedScore < 0.5 ? 'Consider revising content for better engagement' : 'Content looks good for high engagement',
        timeBonus === 0 ? 'Consider posting at peak engagement times (2pm, 4pm, 7pm)' : 'Good timing for optimal engagement'
      ],
      predicted_metrics: {
        likes: Math.floor(predictedScore * 1000),
        shares: Math.floor(predictedScore * 200),
        comments: Math.floor(predictedScore * 100),
        reach: Math.floor(predictedScore * 5000)
      }
    });
  } catch (error) {
    console.error('Error predicting performance:', error);
    res.status(500).json({
      error: 'Failed to predict performance',
      code: 'PERFORMANCE_PREDICTION_ERROR'
    });
  }
});

// Generate content variations
router.post('/variations', authenticateToken, async (req, res) => {
  try {
    const { content, options } = req.body;
    const openAIService = require('../services/openAIService');

    const variations = await openAIService.generateContentVariations(content, options);

    res.json(variations);
  } catch (error) {
    console.error('Error generating variations:', error);
    res.status(500).json({ error: 'Failed to generate variations' });
  }
});

// Generate hashtags
router.post('/hashtags', authenticateToken, async (req, res) => {
  try {
    const { content, options } = req.body;
    const openAIService = require('../services/openAIService');

    const hashtags = await openAIService.generateHashtags(content, options);

    res.json(hashtags);
  } catch (error) {
    console.error('Error generating hashtags:', error);
    res.status(500).json({ error: 'Failed to generate hashtags' });
  }
});

// Optimize content for platform
router.post('/optimize', authenticateToken, async (req, res) => {
  try {
    const { content, platform } = req.body;
    const openAIService = require('../services/openAIService');

    const optimizedContent = await openAIService.optimizeForPlatform(content, platform);

    res.json(optimizedContent);
  } catch (error) {
    console.error('Error optimizing content:', error);
    res.status(500).json({ error: 'Failed to optimize content' });
  }
});

export default router;