
import React, { useState } from 'react';
import { Target, TrendingUp, Clock, Users, Hash, Image } from 'lucide-react';

const ContentPredictor = () => {
  const [contentText, setContentText] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('linkedin');
  const [hasImage, setHasImage] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('14:00');

  const platforms = [
    { value: 'linkedin', label: 'LinkedIn', color: 'bg-blue-500' },
    { value: 'twitter', label: 'Twitter', color: 'bg-sky-500' },
    { value: 'instagram', label: 'Instagram', color: 'bg-pink-500' },
    { value: 'facebook', label: 'Facebook', color: 'bg-blue-600' },
  ];

  const generatePrediction = () => {
    // Mock prediction logic based on content analysis
    const wordCount = contentText.split(' ').length;
    const hasHashtags = contentText.includes('#');
    const hasQuestion = contentText.includes('?');
    const hasEmojis = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]/u.test(contentText);
    
    let baseScore = 65;
    
    // Adjust score based on content factors
    if (wordCount >= 10 && wordCount <= 150) baseScore += 10;
    if (hasHashtags) baseScore += 8;
    if (hasQuestion) baseScore += 12;
    if (hasEmojis) baseScore += 5;
    if (hasImage) baseScore += 15;
    
    // Platform-specific adjustments
    if (selectedPlatform === 'linkedin' && wordCount > 50) baseScore += 10;
    if (selectedPlatform === 'twitter' && wordCount <= 280) baseScore += 8;
    if (selectedPlatform === 'instagram' && hasImage) baseScore += 10;
    
    // Time-based adjustments
    const hour = parseInt(scheduledTime.split(':')[0]);
    if ((hour >= 9 && hour <= 11) || (hour >= 14 && hour <= 16)) baseScore += 8;
    
    return Math.min(Math.max(baseScore, 1), 100);
  };

  const prediction = contentText ? generatePrediction() : 0;

  const getPredictionColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getPredictionLabel = (score: number) => {
    if (score >= 80) return 'High Performance';
    if (score >= 60) return 'Good Performance';
    return 'Needs Improvement';
  };

  const getRecommendations = () => {
    const recommendations = [];
    
    if (!contentText.includes('#')) {
      recommendations.push('Add relevant hashtags to increase discoverability');
    }
    
    if (!contentText.includes('?')) {
      recommendations.push('Include a question to encourage engagement');
    }
    
    if (!hasImage) {
      recommendations.push('Add an image or visual content for better engagement');
    }
    
    const wordCount = contentText.split(' ').length;
    if (selectedPlatform === 'linkedin' && wordCount < 50) {
      recommendations.push('LinkedIn posts perform better with 50-150 words');
    }
    
    if (selectedPlatform === 'twitter' && wordCount > 40) {
      recommendations.push('Twitter posts perform better when concise');
    }
    
    const hour = parseInt(scheduledTime.split(':')[0]);
    if (hour < 9 || hour > 17) {
      recommendations.push('Consider posting during business hours (9 AM - 5 PM) for better reach');
    }
    
    return recommendations;
  };

  const estimatedMetrics = {
    likes: Math.round((prediction / 100) * 150 + Math.random() * 50),
    comments: Math.round((prediction / 100) * 25 + Math.random() * 10),
    shares: Math.round((prediction / 100) * 15 + Math.random() * 8),
    reach: Math.round((prediction / 100) * 2500 + Math.random() * 500),
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
          <Target className="w-5 h-5 text-white" />
        </div>
        <h2 className="text-lg font-semibold text-neutral-900">Content Performance Predictor</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Content Text
            </label>
            <textarea
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder="Enter your content to analyze..."
              rows={6}
              className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-sage/20 focus:border-sage transition-all duration-200 resize-none"
            />
            <div className="text-xs text-neutral-500 mt-1">
              {contentText.split(' ').filter(word => word.length > 0).length} words
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Platform
              </label>
              <select
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value)}
                className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-sage/20 focus:border-sage transition-all duration-200"
              >
                {platforms.map((platform) => (
                  <option key={platform.value} value={platform.value}>
                    {platform.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Scheduled Time
              </label>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-sage/20 focus:border-sage transition-all duration-200"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="hasImage"
              checked={hasImage}
              onChange={(e) => setHasImage(e.target.checked)}
              className="w-4 h-4 text-sage border-neutral-300 rounded focus:ring-sage/20"
            />
            <label htmlFor="hasImage" className="text-sm text-neutral-700">
              Includes image or visual content
            </label>
          </div>
        </div>

        {/* Prediction Section */}
        <div className="space-y-4">
          {contentText ? (
            <>
              {/* Performance Score */}
              <div className="text-center p-6 bg-neutral-50 rounded-xl">
                <div className="text-4xl font-bold text-sage mb-2">{prediction}</div>
                <div className={`inline-block px-3 py-1 rounded-lg text-sm font-medium border ${getPredictionColor(prediction)}`}>
                  {getPredictionLabel(prediction)}
                </div>
                <div className="text-xs text-neutral-500 mt-2">Performance Score (out of 100)</div>
              </div>

              {/* Estimated Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-neutral-50 rounded-lg p-4 text-center">
                  <div className="text-lg font-semibold text-neutral-900">{estimatedMetrics.likes}</div>
                  <div className="text-xs text-neutral-600">Estimated Likes</div>
                </div>
                <div className="bg-neutral-50 rounded-lg p-4 text-center">
                  <div className="text-lg font-semibold text-neutral-900">{estimatedMetrics.comments}</div>
                  <div className="text-xs text-neutral-600">Estimated Comments</div>
                </div>
                <div className="bg-neutral-50 rounded-lg p-4 text-center">
                  <div className="text-lg font-semibold text-neutral-900">{estimatedMetrics.shares}</div>
                  <div className="text-xs text-neutral-600">Estimated Shares</div>
                </div>
                <div className="bg-neutral-50 rounded-lg p-4 text-center">
                  <div className="text-lg font-semibold text-neutral-900">{estimatedMetrics.reach}</div>
                  <div className="text-xs text-neutral-600">Estimated Reach</div>
                </div>
              </div>

              {/* Recommendations */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-neutral-900">Recommendations:</h4>
                {getRecommendations().map((rec, index) => (
                  <div key={index} className="text-sm text-neutral-600 flex items-start space-x-2">
                    <TrendingUp className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-neutral-400 text-center p-8">
              <div>
                <Target className="w-12 h-12 mx-auto mb-4 text-neutral-300" />
                <p>Enter content above to see performance predictions</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContentPredictor;
