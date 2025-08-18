
import React, { useState, useEffect } from 'react';
import { AlertTriangle, TrendingUp, TrendingDown, Bell, Eye, MessageSquare } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { useWebSocket } from '../../hooks/useWebSocket';

interface Mention {
  id: string;
  platform: string;
  author: string;
  content: string;
  sentiment: number;
  sentimentLabel: string;
  timestamp: string;
  engagement: {
    likes: number;
    shares: number;
    comments: number;
  };
  reach: number;
}

interface Alert {
  type: string;
  severity: string;
  message: string;
  actionRequired: boolean;
  mentions?: Mention[];
}

const RealTimeSentiment = () => {
  const [mentions, setMentions] = useState<Mention[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [competitors, setCompetitors] = useState<any[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [brandName, setBrandName] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState(['twitter', 'facebook', 'linkedin']);

  const { data: sentimentData, loading, error, request } = useApi();
  const { connected, lastMessage } = useWebSocket('/sentiment');

  // Monitor brand mentions
  const startMonitoring = async () => {
    if (!brandName.trim()) {
      alert('Please enter a brand name to monitor');
      return;
    }

    setIsMonitoring(true);
    try {
      await request(`/api/analytics/sentiment/mentions?brand=${encodeURIComponent(brandName)}&platforms=${selectedPlatforms.join(',')}`);
    } catch (error) {
      console.error('Error starting monitoring:', error);
      setIsMonitoring(false);
    }
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
  };

  // Load competitor data
  const loadCompetitorData = async () => {
    try {
      const competitorList = [
        { name: 'Competitor 1', id: 'comp1' },
        { name: 'Competitor 2', id: 'comp2' }
      ];
      
      await request(`/api/analytics/sentiment/competitors?competitors=${encodeURIComponent(JSON.stringify(competitorList))}`);
    } catch (error) {
      console.error('Error loading competitor data:', error);
    }
  };

  // Check for alerts
  const checkAlerts = async () => {
    try {
      await request('/api/analytics/sentiment/alerts');
    } catch (error) {
      console.error('Error checking alerts:', error);
    }
  };

  useEffect(() => {
    if (sentimentData) {
      if (sentimentData.mentions) {
        setMentions(sentimentData.mentions);
      }
      if (sentimentData.alerts) {
        setAlerts(sentimentData.alerts);
      }
      if (sentimentData.competitors) {
        setCompetitors(Object.entries(sentimentData.competitors).map(([name, data]) => ({
          name,
          ...data
        })));
      }
    }
  }, [sentimentData]);

  useEffect(() => {
    if (lastMessage) {
      try {
        const message = JSON.parse(lastMessage);
        if (message.type === 'new_mention') {
          setMentions(prev => [message.data, ...prev.slice(0, 99)]);
        } else if (message.type === 'alert') {
          setAlerts(prev => [message.data, ...prev]);
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    }
  }, [lastMessage]);

  const getSentimentColor = (sentiment: number) => {
    if (sentiment > 0.3) return 'text-green-600 bg-green-50';
    if (sentiment < -0.3) return 'text-red-600 bg-red-50';
    return 'text-yellow-600 bg-yellow-50';
  };

  const getAlertSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'border-red-500 bg-red-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      case 'low': return 'border-blue-500 bg-blue-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
        <h3 className="text-lg font-semibold text-neutral-900 mb-4">Real-Time Sentiment Monitoring</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Brand Name
            </label>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Enter brand name to monitor"
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-sage focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Platforms
            </label>
            <div className="flex flex-wrap gap-2">
              {['twitter', 'facebook', 'linkedin', 'instagram'].map(platform => (
                <label key={platform} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedPlatforms.includes(platform)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedPlatforms([...selectedPlatforms, platform]);
                      } else {
                        setSelectedPlatforms(selectedPlatforms.filter(p => p !== platform));
                      }
                    }}
                    className="mr-2"
                  />
                  <span className="text-sm capitalize">{platform}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4 mt-4">
          <button
            onClick={isMonitoring ? stopMonitoring : startMonitoring}
            disabled={loading}
            className={`px-4 py-2 rounded-lg font-medium ${
              isMonitoring 
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-sage hover:bg-sage/90 text-white'
            }`}
          >
            {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
          </button>
          
          <button
            onClick={loadCompetitorData}
            disabled={loading}
            className="px-4 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50"
          >
            Load Competitor Data
          </button>
          
          <button
            onClick={checkAlerts}
            disabled={loading}
            className="px-4 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50"
          >
            Check Alerts
          </button>
          
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-sm text-neutral-600">
              {connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
          <div className="flex items-center space-x-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h3 className="text-lg font-semibold text-neutral-900">Active Alerts</h3>
          </div>
          
          <div className="space-y-3">
            {alerts.map((alert, index) => (
              <div key={index} className={`p-4 rounded-lg border-l-4 ${getAlertSeverityColor(alert.severity)}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-neutral-900">{alert.message}</span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    alert.severity === 'high' ? 'bg-red-100 text-red-800' :
                    alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {alert.severity.toUpperCase()}
                  </span>
                </div>
                
                {alert.actionRequired && (
                  <div className="text-sm text-neutral-600">
                    ⚠️ Immediate action required
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Competitor Tracking */}
      {competitors.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Competitor Sentiment</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {competitors.map((competitor, index) => (
              <div key={index} className="p-4 border border-neutral-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-neutral-900">{competitor.name}</h4>
                  <span className={`px-2 py-1 rounded text-xs ${getSentimentColor(competitor.sentiment?.score || 0)}`}>
                    {competitor.sentiment?.label || 'neutral'}
                  </span>
                </div>
                
                <div className="text-sm text-neutral-600 space-y-1">
                  <div>Mentions: {competitor.mentionCount || 0}</div>
                  <div className="flex items-center">
                    Score: {(competitor.sentiment?.score || 0).toFixed(2)}
                    {competitor.trends?.change && (
                      <span className={`ml-2 flex items-center ${
                        competitor.trends.change > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {competitor.trends.change > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {Math.abs(competitor.trends.change)}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Live Mentions Feed */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-neutral-900">Live Mentions</h3>
          <div className="text-sm text-neutral-600">
            {mentions.length} mentions
          </div>
        </div>
        
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {mentions.length === 0 ? (
            <div className="text-center text-neutral-500 py-8">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No mentions yet. Start monitoring to see live mentions.</p>
            </div>
          ) : (
            mentions.map((mention) => (
              <div key={mention.id} className="p-4 border border-neutral-200 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">{mention.platform}</span>
                    <span className="text-sm text-neutral-600">@{mention.author}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded text-xs ${getSentimentColor(mention.sentiment)}`}>
                      {mention.sentimentLabel}
                    </span>
                    <span className="text-xs text-neutral-500">
                      {new Date(mention.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
                
                <p className="text-neutral-700 mb-3">{mention.content}</p>
                
                <div className="flex items-center space-x-4 text-xs text-neutral-500">
                  <div className="flex items-center space-x-1">
                    <Eye className="w-3 h-3" />
                    <span>{mention.reach}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span>👍</span>
                    <span>{mention.engagement.likes}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span>🔄</span>
                    <span>{mention.engagement.shares}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span>💬</span>
                    <span>{mention.engagement.comments}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default RealTimeSentiment;
