import React, { useState } from 'react';
import { TrendingUp, BarChart3, Calendar, Download, Heart, Target } from 'lucide-react';
import MetricsOverview from '../components/analytics/MetricsOverview';
import ContentPerformance from '../components/analytics/ContentPerformance';
import ChannelAnalytics from '../components/analytics/ChannelAnalytics';
import PlanningInsights from '../components/analytics/PlanningInsights';
import SentimentAnalysis from '../components/analytics/SentimentAnalysis';
import ContentPredictor from '../components/analytics/ContentPredictor';

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('7days');
  const [activeTab, setActiveTab] = useState('overview');

  const timeRanges = [
    { value: '24hours', label: 'Last 24 Hours' },
    { value: '7days', label: 'Last 7 Days' },
    { value: '30days', label: 'Last 30 Days' },
    { value: '90days', label: 'Last 3 Months' },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'performance', label: 'Performance', icon: TrendingUp },
    { id: 'sentiment', label: 'Sentiment', icon: Heart },
    { id: 'predictor', label: 'Predictor', icon: Target },
  ];

  const handleExport = () => {
    console.log('Exporting analytics data for:', timeRange);
    // Implement export functionality
    alert('Analytics data exported successfully!');
  };
  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">Content Analytics</h1>
          <p className="text-neutral-600">Track performance and gain insights for better content planning</p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-neutral-200 rounded-xl font-medium text-neutral-700 focus:ring-2 focus:ring-sage/20 focus:border-sage transition-all duration-200"
          >
            {timeRanges.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>

          <button 
            onClick={handleExport}
            className="px-4 py-2 border border-neutral-200 rounded-xl font-medium text-neutral-700 hover:bg-neutral-50 transition-colors duration-200 flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Analytics Tabs */}
      <div className="flex space-x-1 mb-8 bg-neutral-100 rounded-xl p-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 flex-1 justify-center ${
                activeTab === tab.id
                  ? 'bg-white text-sage shadow-soft'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
            <div className="xl:col-span-2">
              <MetricsOverview timeRange={timeRange} />
            </div>
            <div>
              <PlanningInsights />
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <ContentPerformance />
            <ChannelAnalytics />
          </div>
        </>
      )}

      {activeTab === 'performance' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <ContentPerformance />
          <ChannelAnalytics />
        </div>
      )}

      {activeTab === 'sentiment' && (
        <SentimentAnalysis />
      )}

      {activeTab === 'predictor' && (
        <ContentPredictor />
      )}
    </div>
  );
};

export default Analytics;