
class SentimentService {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.brandMentions = new Map();
    this.alertThresholds = {
      crisis: -0.7,
      negative_spike: -0.5,
      mention_volume_spike: 10
    };
  }

  // Real-time brand mention monitoring
  async monitorBrandMentions(brandName, platforms = ['twitter', 'facebook', 'linkedin']) {
    try {
      const mentions = [];
      
      for (const platform of platforms) {
        const platformMentions = await this.fetchPlatformMentions(platform, brandName);
        mentions.push(...platformMentions);
      }

      // Process mentions for sentiment
      const processedMentions = await Promise.all(
        mentions.map(mention => this.processMention(mention))
      );

      // Check for alerts
      const alerts = this.checkForAlerts(processedMentions);
      
      return {
        mentions: processedMentions,
        alerts,
        summary: this.generateSummary(processedMentions)
      };
    } catch (error) {
      console.error('Error monitoring brand mentions:', error);
      return { mentions: [], alerts: [], summary: null };
    }
  }

  // Competitor sentiment tracking
  async trackCompetitorSentiment(competitors, timeframe = '24h') {
    const competitorData = {};

    for (const competitor of competitors) {
      try {
        const mentions = await this.monitorBrandMentions(competitor.name);
        competitorData[competitor.name] = {
          ...competitor,
          sentiment: this.calculateAverageSentiment(mentions.mentions),
          mentionCount: mentions.mentions.length,
          trends: await this.calculateTrends(competitor.name, timeframe)
        };
      } catch (error) {
        console.error(`Error tracking competitor ${competitor.name}:`, error);
      }
    }

    return competitorData;
  }

  // Crisis detection and alerts
  async detectCrisis(mentions) {
    const alerts = [];
    const recentMentions = mentions.filter(m => 
      new Date(m.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000)
    );

    // Check sentiment crisis
    const avgSentiment = this.calculateAverageSentiment(recentMentions);
    if (avgSentiment < this.alertThresholds.crisis) {
      alerts.push({
        type: 'crisis',
        severity: 'high',
        message: `Crisis detected: Average sentiment dropped to ${avgSentiment.toFixed(2)}`,
        actionRequired: true,
        mentions: recentMentions.filter(m => m.sentiment < -0.5)
      });
    }

    // Check volume spike
    const volumeSpike = this.detectVolumeSpike(recentMentions);
    if (volumeSpike.isSpike) {
      alerts.push({
        type: 'volume_spike',
        severity: volumeSpike.sentiment < 0 ? 'high' : 'medium',
        message: `Mention volume spike detected: ${volumeSpike.increase}% increase`,
        actionRequired: volumeSpike.sentiment < 0
      });
    }

    return alerts;
  }

  // Sentiment trend analysis
  async analyzeTrends(timeframe = '30d') {
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeframe) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
    }

    const trends = {
      overall: await this.calculateOverallTrend(startDate, endDate),
      platforms: await this.calculatePlatformTrends(startDate, endDate),
      topics: await this.calculateTopicTrends(startDate, endDate),
      predictions: await this.generatePredictions(startDate, endDate)
    };

    return trends;
  }

  // Helper methods
  async fetchPlatformMentions(platform, brandName) {
    // Mock implementation - integrate with actual social media APIs
    const mockMentions = [
      {
        id: `${platform}_${Date.now()}`,
        platform,
        author: 'user123',
        content: `Just tried ${brandName} and it's amazing!`,
        timestamp: new Date().toISOString(),
        engagement: { likes: 10, shares: 2, comments: 1 },
        reach: 1000
      }
    ];
    
    return mockMentions;
  }

  async processMention(mention) {
    const sentiment = await this.analyzeSentiment(mention.content);
    const topics = await this.extractTopics(mention.content);
    
    return {
      ...mention,
      sentiment: sentiment.score,
      sentimentLabel: sentiment.label,
      topics,
      processed: true,
      processedAt: new Date().toISOString()
    };
  }

  async analyzeSentiment(text) {
    // Integration with sentiment analysis API or local model
    if (!this.apiKey) {
      // Mock sentiment analysis
      const scores = [-0.8, -0.3, 0.1, 0.5, 0.9];
      const score = scores[Math.floor(Math.random() * scores.length)];
      return {
        score,
        label: score < -0.3 ? 'negative' : score > 0.3 ? 'positive' : 'neutral',
        confidence: Math.random() * 0.3 + 0.7
      };
    }

    // Implement actual OpenAI sentiment analysis
    return { score: 0, label: 'neutral', confidence: 0.5 };
  }

  async extractTopics(text) {
    // Extract key topics/themes from text
    const topics = ['product', 'service', 'support', 'pricing', 'features'];
    return topics.filter(() => Math.random() > 0.7);
  }

  calculateAverageSentiment(mentions) {
    if (mentions.length === 0) return 0;
    const sum = mentions.reduce((acc, mention) => acc + mention.sentiment, 0);
    return sum / mentions.length;
  }

  checkForAlerts(mentions) {
    const alerts = [];
    
    // Check for negative sentiment spike
    const negativeMentions = mentions.filter(m => m.sentiment < -0.5);
    if (negativeMentions.length > 3) {
      alerts.push({
        type: 'negative_spike',
        severity: 'medium',
        message: `${negativeMentions.length} negative mentions detected`,
        mentions: negativeMentions
      });
    }

    return alerts;
  }

  generateSummary(mentions) {
    const total = mentions.length;
    const positive = mentions.filter(m => m.sentiment > 0.3).length;
    const negative = mentions.filter(m => m.sentiment < -0.3).length;
    const neutral = total - positive - negative;

    return {
      total,
      positive,
      negative,
      neutral,
      averageSentiment: this.calculateAverageSentiment(mentions),
      topTopics: this.getTopTopics(mentions)
    };
  }

  detectVolumeSpike(recentMentions) {
    // Compare with historical average
    const historicalAvg = 5; // Mock historical average
    const currentVolume = recentMentions.length;
    const increase = ((currentVolume - historicalAvg) / historicalAvg) * 100;
    
    return {
      isSpike: increase > this.alertThresholds.mention_volume_spike,
      increase,
      sentiment: this.calculateAverageSentiment(recentMentions)
    };
  }

  getTopTopics(mentions) {
    const topicCounts = {};
    mentions.forEach(mention => {
      mention.topics?.forEach(topic => {
        topicCounts[topic] = (topicCounts[topic] || 0) + 1;
      });
    });

    return Object.entries(topicCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([topic, count]) => ({ topic, count }));
  }

  async calculateOverallTrend(startDate, endDate) {
    // Mock trend calculation
    return {
      direction: 'improving',
      change: 15.5,
      confidence: 0.82
    };
  }

  async calculatePlatformTrends(startDate, endDate) {
    return {
      twitter: { direction: 'improving', change: 12.3 },
      facebook: { direction: 'declining', change: -8.1 },
      linkedin: { direction: 'stable', change: 2.1 }
    };
  }

  async calculateTopicTrends(startDate, endDate) {
    return [
      { topic: 'product', trend: 'rising', change: 25.6 },
      { topic: 'support', trend: 'falling', change: -12.3 }
    ];
  }

  async generatePredictions(startDate, endDate) {
    return {
      nextWeek: { sentiment: 0.75, confidence: 0.68 },
      nextMonth: { sentiment: 0.72, confidence: 0.54 }
    };
  }
}

module.exports = SentimentService;
