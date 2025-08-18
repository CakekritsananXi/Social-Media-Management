import React, { useState } from 'react';
import { Download, Trash2, AlertTriangle, FileText, Calendar, Users, Image, BarChart3, Settings } from 'lucide-react';
import { apiClient } from '../../config/api';
import { useToast } from '../../hooks/useToast';
import { useAuth } from '../../contexts/AuthContext';

interface DataCategory {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  dataTypes: string[];
  estimatedSize: string;
  retentionPeriod: string;
}

interface ExportRequest {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  requestedAt: string;
  completedAt?: string;
  downloadUrl?: string;
  expiresAt?: string;
}

interface DeletionRequest {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  requestedAt: string;
  completedAt?: string;
  dataCategories: string[];
}

const DataManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'export' | 'delete' | 'history'>('export');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [exportRequests, setExportRequests] = useState<ExportRequest[]>([]);
  const [deletionRequests, setDeletionRequests] = useState<DeletionRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  const dataCategories: DataCategory[] = [
    {
      id: 'profile',
      name: 'Profile Information',
      description: 'Your account details, preferences, and settings',
      icon: Users,
      dataTypes: ['Name', 'Email', 'Avatar', 'Preferences', 'Settings'],
      estimatedSize: '< 1 MB',
      retentionPeriod: 'Until account deletion'
    },
    {
      id: 'content',
      name: 'Content & Posts',
      description: 'All content you have created or shared',
      icon: FileText,
      dataTypes: ['Posts', 'Comments', 'Drafts', 'Templates', 'Schedules'],
      estimatedSize: '5-50 MB',
      retentionPeriod: '5 years after deletion'
    },
    {
      id: 'media',
      name: 'Media Files',
      description: 'Images, videos, and other uploaded files',
      icon: Image,
      dataTypes: ['Images', 'Videos', 'Documents', 'Audio files'],
      estimatedSize: '100-500 MB',
      retentionPeriod: '3 years after deletion'
    },
    {
      id: 'analytics',
      name: 'Analytics Data',
      description: 'Performance metrics and usage statistics',
      icon: BarChart3,
      dataTypes: ['Views', 'Engagement', 'Performance metrics', 'Reports'],
      estimatedSize: '1-10 MB',
      retentionPeriod: '2 years'
    },
    {
      id: 'activity',
      name: 'Activity Logs',
      description: 'Your login history and activity logs',
      icon: Calendar,
      dataTypes: ['Login history', 'Actions', 'API usage', 'Audit logs'],
      estimatedSize: '< 5 MB',
      retentionPeriod: '1 year'
    }
  ];

  const requestDataExport = async () => {
    if (selectedCategories.length === 0) {
      showError('Please select at least one data category');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post('/gdpr/export', {
        categories: selectedCategories,
        format: 'json' // Options: json, csv, xml
      });

      showSuccess('Data export request submitted successfully');
      setExportRequests(prev => [response, ...prev]);
      setSelectedCategories([]);
    } catch (error) {
      showError('Failed to submit data export request');
    } finally {
      setLoading(false);
    }
  };

  const requestDataDeletion = async () => {
    if (selectedCategories.length === 0) {
      showError('Please select at least one data category');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post('/gdpr/delete', {
        categories: selectedCategories,
        confirmation: true
      });

      showSuccess('Data deletion request submitted successfully');
      setDeletionRequests(prev => [response, ...prev]);
      setSelectedCategories([]);
      setShowConfirmation(false);
    } catch (error) {
      showError('Failed to submit data deletion request');
    } finally {
      setLoading(false);
    }
  };

  const downloadExport = async (exportId: string, downloadUrl: string) => {
    try {
      const response = await fetch(downloadUrl);
      const blob = await response.blob();
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `data-export-${exportId}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      showSuccess('Data export downloaded successfully');
    } catch (error) {
      showError('Failed to download data export');
    }
  };

  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50';
      case 'processing': return 'text-blue-600 bg-blue-50';
      case 'failed': return 'text-red-600 bg-red-50';
      default: return 'text-yellow-600 bg-yellow-50';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900 mb-2">Data Management</h1>
        <p className="text-neutral-600">
          Manage your personal data in compliance with GDPR regulations
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-8 bg-neutral-100 rounded-xl p-1">
        {[
          { id: 'export', label: 'Export Data', icon: Download },
          { id: 'delete', label: 'Delete Data', icon: Trash2 },
          { id: 'history', label: 'Request History', icon: Calendar }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 flex-1 justify-center ${
                activeTab === tab.id
                  ? 'bg-white text-sage shadow-soft'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Export Data Tab */}
      {activeTab === 'export' && (
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h3 className="font-medium text-blue-900 mb-2">Data Export Rights</h3>
            <p className="text-sm text-blue-800">
              Under GDPR Article 20, you have the right to receive your personal data in a structured, 
              commonly used, and machine-readable format. You can also request to transmit this data 
              to another service provider.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">
              Select Data Categories to Export
            </h3>
            
            <div className="space-y-4">
              {dataCategories.map((category) => {
                const Icon = category.icon;
                const isSelected = selectedCategories.includes(category.id);
                
                return (
                  <div
                    key={category.id}
                    className={`border rounded-xl p-4 cursor-pointer transition-all ${
                      isSelected 
                        ? 'border-sage bg-sage/5' 
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                    onClick={() => handleCategoryToggle(category.id)}
                  >
                    <div className="flex items-start space-x-4">
                      <div className={`p-3 rounded-lg ${
                        isSelected ? 'bg-sage text-white' : 'bg-neutral-100 text-neutral-600'
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-neutral-900">{category.name}</h4>
                          <span className="text-sm text-neutral-500">{category.estimatedSize}</span>
                        </div>
                        
                        <p className="text-sm text-neutral-600 mb-3">{category.description}</p>
                        
                        <div className="grid grid-cols-2 gap-4 text-xs text-neutral-500">
                          <div>
                            <span className="font-medium">Data Types:</span>
                            <div className="mt-1">{category.dataTypes.join(', ')}</div>
                          </div>
                          <div>
                            <span className="font-medium">Retention:</span>
                            <div className="mt-1">{category.retentionPeriod}</div>
                          </div>
                        </div>
                      </div>
                      
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        isSelected 
                          ? 'border-sage bg-sage' 
                          : 'border-neutral-300'
                      }`}>
                        {isSelected && (
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={requestDataExport}
              disabled={loading || selectedCategories.length === 0}
              className="bg-sage hover:bg-sage/90 text-white px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>{loading ? 'Processing...' : 'Request Export'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Delete Data Tab */}
      {activeTab === 'delete' && (
        <div className="space-y-6">
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
              <div>
                <h3 className="font-medium text-red-900 mb-2">Data Deletion Warning</h3>
                <p className="text-sm text-red-800">
                  Under GDPR Article 17 (Right to Erasure), you can request deletion of your personal data. 
                  <strong className="font-medium"> This action is irreversible and cannot be undone.</strong> 
                  Some data may be retained for legal compliance purposes.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">
              Select Data Categories to Delete
            </h3>
            
            <div className="space-y-4">
              {dataCategories.filter(cat => cat.id !== 'profile').map((category) => {
                const Icon = category.icon;
                const isSelected = selectedCategories.includes(category.id);
                
                return (
                  <div
                    key={category.id}
                    className={`border rounded-xl p-4 cursor-pointer transition-all ${
                      isSelected 
                        ? 'border-red-300 bg-red-50' 
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                    onClick={() => handleCategoryToggle(category.id)}
                  >
                    <div className="flex items-start space-x-4">
                      <div className={`p-3 rounded-lg ${
                        isSelected ? 'bg-red-600 text-white' : 'bg-neutral-100 text-neutral-600'
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-neutral-900">{category.name}</h4>
                        </div>
                        
                        <p className="text-sm text-neutral-600 mb-3">{category.description}</p>
                        
                        <div className="text-xs text-neutral-500">
                          <span className="font-medium">Retention after deletion:</span>
                          <span className="ml-1">{category.retentionPeriod}</span>
                        </div>
                      </div>
                      
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        isSelected 
                          ? 'border-red-600 bg-red-600' 
                          : 'border-neutral-300'
                      }`}>
                        {isSelected && (
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4">
            <p className="text-sm text-neutral-600">
              <strong>Note:</strong> Profile information cannot be selectively deleted. To delete your profile, 
              please contact support or use the account deletion option in your account settings.
            </p>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => setShowConfirmation(true)}
              disabled={selectedCategories.length === 0}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <Trash2 className="w-4 h-4" />
              <span>Request Deletion</span>
            </button>
          </div>
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Export Requests</h3>
            {exportRequests.length === 0 ? (
              <p className="text-neutral-500 text-center py-8">No export requests found</p>
            ) : (
              <div className="space-y-4">
                {exportRequests.map((request) => (
                  <div key={request.id} className="border border-neutral-200 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center space-x-3 mb-2">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request.status)}`}>
                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                          </span>
                          <span className="text-sm text-neutral-500">
                            Requested: {new Date(request.requestedAt).toLocaleDateString()}
                          </span>
                        </div>
                        {request.completedAt && (
                          <p className="text-sm text-neutral-600">
                            Completed: {new Date(request.completedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      
                      {request.status === 'completed' && request.downloadUrl && (
                        <button
                          onClick={() => downloadExport(request.id, request.downloadUrl!)}
                          className="bg-sage hover:bg-sage/90 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                        >
                          <Download className="w-4 h-4" />
                          <span>Download</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Deletion Requests</h3>
            {deletionRequests.length === 0 ? (
              <p className="text-neutral-500 text-center py-8">No deletion requests found</p>
            ) : (
              <div className="space-y-4">
                {deletionRequests.map((request) => (
                  <div key={request.id} className="border border-neutral-200 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center space-x-3 mb-2">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request.status)}`}>
                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                          </span>
                          <span className="text-sm text-neutral-500">
                            Requested: {new Date(request.requestedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-neutral-600">
                          Categories: {request.dataCategories.join(', ')}
                        </p>
                        {request.completedAt && (
                          <p className="text-sm text-neutral-600">
                            Completed: {new Date(request.completedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-neutral-900 mb-2">Confirm Data Deletion</h3>
              <p className="text-neutral-600">
                Are you sure you want to delete the selected data? This action cannot be undone.
              </p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-red-800">
                <strong>Categories to be deleted:</strong>
              </p>
              <ul className="list-disc list-inside mt-2 text-sm text-red-700">
                {selectedCategories.map(id => {
                  const category = dataCategories.find(c => c.id === id);
                  return <li key={id}>{category?.name}</li>;
                })}
              </ul>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowConfirmation(false)}
                className="flex-1 px-4 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={requestDataDeletion}
                disabled={loading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Delete Data'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataManagement;
