
import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Heart, MessageCircle, Share, AlertTriangle } from 'lucide-react';

const SentimentAnalysis = () => {
  const [timeRange, setTimeRange] = useState('7days');

  const sentimentData = {
    overall: {
      score: 78,
      trend: '+5%',
      positive: 65,
      neutral: 25,
      negative: 10,
    },
    byPlatform: [
      { platform: 'LinkedIn', score: 85, change: '+8%', trend: 'up' },
      { platform: 'Twitter', score: 72, change: '+3%', trend: 'up' },
      { platform: 'Instagram', score: 80, change: '-2%', trend: 'down' },
      { platform: 'Facebook', score: 75, change: '+6%', trend: 'up' },
    ],
    mentions: [
      {
        id: 1,
        platform: 'twitter',
        user: '@techcrunch',
        content: 'Amazing product launch! The innovation is incredible.',
        sentiment: 'positive',
        score: 92,
        engagement: { likes: 234, replies: 45, shares: 67 },
        timestamp: '2 hours ago',
      },
      {
        id: 2,
        platform: 'linkedin',
        user: 'Sarah Johnson',
        content: 'Been using this for months. Game changer for our team productivity.',
        sentiment: 'positive',
        score: 88,
        engagement: { likes: 156, replies: 23, shares: 34 },
        timestamp: '4 hours ago',
      },
      {
        id: 3,
        platform: 'instagram',
        user: '@designstudio',
        content: 'Love the new features but the UI could be improved.',
        sentiment: 'neutral',
        score: 65,
        engagement: { likes: 89, replies: 12, shares: 5 },
        timestamp: '6 hours ago',
      },
      {
        id: 4,
        platform: 'facebook',
        user: 'Mark Thompson',
        content: 'Disappointed with the recent update. Several bugs.',
        sentiment: 'negative',
        score: 25,
        engagement: { likes: 12, replies: 8, shares: 2 },
        timestamp: '8 hours ago',
      },
    ],
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'neutral':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'negative':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-neutral-600 bg-neutral-50 border-neutral-200';
    }
  };

  const getPlatformIcon = (platform: string) => {
    // Return appropriate platform icon based on platform name
    return '📱';
  };

  return (
    <div className="space-y-6">
      {/* Overall Sentiment Score */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-neutral-900">Sentiment Overview</h3>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-neutral-200 rounded-lg text-sm"
          >
            <option value="24hours">Last 24 Hours</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-sage mb-2">{sentimentData.overall.score}</div>
            <div className="text-sm text-neutral-600 mb-1">Overall Score</div>
            <div className="flex items-center justify-center text-sm text-green-600">
              <TrendingUp className="w-4 h-4 mr-1" />
              {sentimentData.overall.trend}
            </div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 mb-2">{sentimentData.overall.positive}%</div>
            <div className="text-sm text-neutral-600">Positive</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600 mb-2">{sentimentData.overall.neutral}%</div>
            <div className="text-sm text-neutral-600">Neutral</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-red-600 mb-2">{sentimentData.overall.negative}%</div>
            <div className="text-sm text-neutral-600">Negative</div>
          </div>
        </div>
      </div>

      {/* Platform Breakdown */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
        <h3 className="text-lg font-semibold text-neutral-900 mb-4">Sentiment by Platform</h3>
        <div className="space-y-4">
          {sentimentData.byPlatform.map((platform, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <span className="text-lg">{getPlatformIcon(platform.platform)}</span>
                <span className="font-medium text-neutral-900">{platform.platform}</span>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-lg font-semibold text-neutral-900">{platform.score}</div>
                  <div className={`text-sm flex items-center ${platform.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {platform.trend === 'up' ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                    {platform.change}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Mentions */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-neutral-900">Recent Brand Mentions</h3>
          <button className="text-sage hover:text-sage/80 text-sm font-medium">
            View All
          </button>
        </div>

        <div className="space-y-4">
          {sentimentData.mentions.map((mention) => (
            <div key={mention.id} className="border border-neutral-200 rounded-xl p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{getPlatformIcon(mention.platform)}</span>
                  <div>
                    <div className="font-medium text-neutral-900">{mention.user}</div>
                    <div className="text-xs text-neutral-500">{mention.timestamp}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${getSentimentColor(mention.sentiment)}`}>
                    {mention.sentiment}
                  </span>
                  <span className="text-sm font-medium text-neutral-600">{mention.score}/100</span>
                </div>
              </div>

              <p className="text-neutral-700 mb-3">{mention.content}</p>

              <div className="flex items-center space-x-4 text-sm text-neutral-500">
                <div className="flex items-center space-x-1">
                  <Heart className="w-4 h-4" />
                  <span>{mention.engagement.likes}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MessageCircle className="w-4 h-4" />
                  <span>{mention.engagement.replies}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Share className="w-4 h-4" />
                  <span>{mention.engagement.shares}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Alerts */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <h3 className="text-lg font-semibold text-amber-900">Sentiment Alerts</h3>
        </div>
        <div className="space-y-2 text-sm text-amber-800">
          <p>• Negative sentiment spike detected on Facebook (-15% from yesterday)</p>
          <p>• 3 mentions require immediate response due to low sentiment scores</p>
          <p>• Trending topic "product update" showing mixed sentiment</p>
        </div>
      </div>
    </div>
  );
};

export default SentimentAnalysis;
