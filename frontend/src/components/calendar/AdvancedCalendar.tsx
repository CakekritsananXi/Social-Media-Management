
import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Filter, Download, Upload, Eye, MoreHorizontal } from 'lucide-react';
import { useApi } from '../../hooks/useApi';

interface ContentSeries {
  id: string;
  name: string;
  description: string;
  posts: number;
  startDate: string;
  endDate: string;
  platforms: string[];
  status: 'draft' | 'active' | 'completed';
}

interface CampaignTimeline {
  id: string;
  name: string;
  type: string;
  startDate: string;
  endDate: string;
  milestones: Array<{
    id: string;
    name: string;
    date: string;
    completed: boolean;
  }>;
  resources: Array<{
    id: string;
    name: string;
    type: string;
    assignee: string;
  }>;
}

const AdvancedCalendar = () => {
  const [view, setView] = useState<'series' | 'campaigns' | 'resources'>('series');
  const [contentSeries, setContentSeries] = useState<ContentSeries[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignTimeline[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);

  const { data, loading, error, request } = useApi();

  useEffect(() => {
    loadData();
  }, [view]);

  const loadData = async () => {
    try {
      switch (view) {
        case 'series':
          await request('/api/calendar/content-series');
          break;
        case 'campaigns':
          await request('/api/calendar/campaigns');
          break;
        case 'resources':
          await request('/api/calendar/resources');
          break;
      }
    } catch (error) {
      console.error('Error loading calendar data:', error);
    }
  };

  const createContentSeries = async (seriesData: Partial<ContentSeries>) => {
    try {
      await request('/api/calendar/content-series', 'POST', seriesData);
      loadData();
    } catch (error) {
      console.error('Error creating content series:', error);
    }
  };

  const bulkSchedule = async (action: string) => {
    try {
      await request('/api/calendar/bulk-operations', 'POST', {
        action,
        items: selectedItems
      });
      loadData();
      setSelectedItems([]);
      setShowBulkActions(false);
    } catch (error) {
      console.error('Error performing bulk operation:', error);
    }
  };

  const exportCalendar = async () => {
    try {
      const response = await request('/api/calendar/export?format=ics');
      // Download the file
      const blob = new Blob([response], { type: 'text/calendar' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'content-calendar.ics';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting calendar:', error);
    }
  };

  useEffect(() => {
    if (data) {
      switch (view) {
        case 'series':
          setContentSeries(data);
          break;
        case 'campaigns':
          setCampaigns(data);
          break;
      }
    }
  }, [data, view]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-700';
      case 'active': return 'bg-green-100 text-green-700';
      case 'completed': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900">Advanced Calendar</h2>
          <p className="text-neutral-600">Plan content series, campaigns, and manage resources</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={exportCalendar}
            className="flex items-center space-x-2 px-4 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
          
          <button className="bg-sage hover:bg-sage/90 text-white px-4 py-2 rounded-lg flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Create {view === 'series' ? 'Series' : view === 'campaigns' ? 'Campaign' : 'Resource Plan'}</span>
          </button>
        </div>
      </div>

      {/* View Tabs */}
      <div className="bg-white rounded-2xl p-1 shadow-soft border border-neutral-100 flex space-x-1 w-fit">
        {[
          { key: 'series', label: 'Content Series' },
          { key: 'campaigns', label: 'Campaign Timeline' },
          { key: 'resources', label: 'Resource Planning' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setView(tab.key as typeof view)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              view === tab.key
                ? 'bg-sage text-white'
                : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bulk Actions */}
      {selectedItems.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <span className="text-blue-800 font-medium">
            {selectedItems.length} item{selectedItems.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => bulkSchedule('reschedule')}
              className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700"
            >
              Bulk Reschedule
            </button>
            <button
              onClick={() => bulkSchedule('duplicate')}
              className="px-3 py-1 bg-green-600 text-white rounded-md text-sm hover:bg-green-700"
            >
              Duplicate
            </button>
            <button
              onClick={() => bulkSchedule('delete')}
              className="px-3 py-1 bg-red-600 text-white rounded-md text-sm hover:bg-red-700"
            >
              Delete
            </button>
            <button
              onClick={() => setSelectedItems([])}
              className="px-3 py-1 border border-neutral-300 rounded-md text-sm hover:bg-neutral-50"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Content Series View */}
      {view === 'series' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {contentSeries.map((series) => (
            <div key={series.id} className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(series.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedItems([...selectedItems, series.id]);
                      } else {
                        setSelectedItems(selectedItems.filter(id => id !== series.id));
                      }
                    }}
                    className="rounded border-neutral-300"
                  />
                  <div>
                    <h3 className="font-semibold text-neutral-900">{series.name}</h3>
                    <span className={`inline-block px-2 py-1 rounded-md text-xs ${getStatusColor(series.status)}`}>
                      {series.status}
                    </span>
                  </div>
                </div>
                <button className="p-2 hover:bg-neutral-100 rounded-lg">
                  <MoreHorizontal className="w-4 h-4 text-neutral-600" />
                </button>
              </div>

              <p className="text-sm text-neutral-600 mb-4">{series.description}</p>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600">Posts:</span>
                  <span className="font-medium">{series.posts}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600">Duration:</span>
                  <span className="font-medium">
                    {new Date(series.startDate).toLocaleDateString()} - {new Date(series.endDate).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1 mt-3">
                  {series.platforms.map((platform, index) => (
                    <span key={index} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-md">
                      {platform}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Campaign Timeline View */}
      {view === 'campaigns' && (
        <div className="space-y-6">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(campaign.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedItems([...selectedItems, campaign.id]);
                      } else {
                        setSelectedItems(selectedItems.filter(id => id !== campaign.id));
                      }
                    }}
                    className="rounded border-neutral-300"
                  />
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900">{campaign.name}</h3>
                    <p className="text-sm text-neutral-600">{campaign.type}</p>
                  </div>
                </div>
                <span className="text-sm text-neutral-600">
                  {new Date(campaign.startDate).toLocaleDateString()} - {new Date(campaign.endDate).toLocaleDateString()}
                </span>
              </div>

              {/* Timeline */}
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-neutral-200"></div>
                <div className="space-y-4">
                  {campaign.milestones.map((milestone, index) => (
                    <div key={milestone.id} className="flex items-center space-x-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center relative z-10 ${
                        milestone.completed ? 'bg-green-500 text-white' : 'bg-white border-2 border-neutral-300'
                      }`}>
                        {milestone.completed ? '✓' : index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-neutral-900">{milestone.name}</h4>
                        <p className="text-sm text-neutral-600">
                          {new Date(milestone.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Resources */}
              <div className="mt-6 pt-6 border-t border-neutral-200">
                <h4 className="font-medium text-neutral-900 mb-3">Resources</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {campaign.resources.map((resource) => (
                    <div key={resource.id} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                      <div>
                        <span className="font-medium text-neutral-900">{resource.name}</span>
                        <p className="text-sm text-neutral-600">{resource.type}</p>
                      </div>
                      <span className="text-sm text-neutral-600">{resource.assignee}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Resource Planning View */}
      {view === 'resources' && (
        <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">Resource Planning</h3>
            <p className="text-neutral-600 mb-4">
              Plan and allocate resources across your content calendar
            </p>
            <button className="bg-sage hover:bg-sage/90 text-white px-4 py-2 rounded-lg">
              Set Up Resource Planning
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedCalendar;
