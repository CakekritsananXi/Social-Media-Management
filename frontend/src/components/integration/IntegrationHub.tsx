import React, { useState, useEffect } from 'react';
import { Link, Settings, CheckCircle, AlertCircle, Plus, Zap } from 'lucide-react';
import { apiClient } from '../../config/api';
import { useToast } from '../../hooks/useToast';

interface Integration {
  id: string;
  name: string;
  type: 'crm' | 'design' | 'analytics' | 'communication';
  description: string;
  icon: string;
  connected: boolean;
  status: 'active' | 'error' | 'connecting';
  connectedAt?: string;
  features: string[];
}

const IntegrationHub = () => {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [loading, setLoading] = useState(false);

  const { showSuccess, showError } = useToast();

  const integrationTypes = [
    { key: 'all', label: 'All Integrations', count: integrations.length },
    { key: 'crm', label: 'CRM', count: integrations.filter(i => i.type === 'crm').length },
    { key: 'design', label: 'Design Tools', count: integrations.filter(i => i.type === 'design').length },
    { key: 'analytics', label: 'Analytics', count: integrations.filter(i => i.type === 'analytics').length },
    { key: 'communication', label: 'Communication', count: integrations.filter(i => i.type === 'communication').length }
  ];

  useEffect(() => {
    loadIntegrations();
  }, []);

  const loadMockIntegrations = () => {
    const mockIntegrations: Integration[] = [
      {
        id: 'salesforce',
        name: 'Salesforce',
        type: 'crm',
        description: 'Sync customer data and track social media leads',
        icon: '🏢',
        connected: false,
        status: 'active',
        features: ['Lead tracking', 'Customer sync', 'Contact management']
      },
      {
        id: 'hubspot',
        name: 'HubSpot',
        type: 'crm',
        description: 'Integrate with HubSpot CRM for lead management',
        icon: '🎯',
        connected: false,
        status: 'active',
        features: ['Contact sync', 'Deal tracking', 'Marketing automation']
      },
      {
        id: 'canva',
        name: 'Canva',
        type: 'design',
        description: 'Import designs and templates from Canva',
        icon: '🎨',
        connected: false,
        status: 'active',
        features: ['Design import', 'Template access', 'Brand kit sync']
      },
      {
        id: 'figma',
        name: 'Figma',
        type: 'design',
        description: 'Collaborate on designs and import assets',
        icon: '🔷',
        connected: false,
        status: 'active',
        features: ['Asset import', 'Design collaboration', 'Version control']
      },
      {
        id: 'google-analytics',
        name: 'Google Analytics',
        type: 'analytics',
        description: 'Enhanced analytics and cross-platform attribution',
        icon: '📊',
        connected: false,
        status: 'active',
        features: ['Traffic analysis', 'Conversion tracking', 'Attribution modeling']
      },
      {
        id: 'slack',
        name: 'Slack',
        type: 'communication',
        description: 'Receive notifications and collaborate in Slack',
        icon: '💬',
        connected: false,
        status: 'active',
        features: ['Notifications', 'Team collaboration', 'Content approval']
      },
      {
        id: 'teams',
        name: 'Microsoft Teams',
        type: 'communication',
        description: 'Integrate with Microsoft Teams for collaboration',
        icon: '👥',
        connected: false,
        status: 'active',
        features: ['Team chat', 'File sharing', 'Meeting integration']
      }
    ];
    setIntegrations(mockIntegrations);
  };

  const loadIntegrations = async () => {
    try {
      setLoading(true);
      // For now, we'll load mock data since the API might not be available
      // const response = await apiClient.get('/integrations/connections');
      // setIntegrations(response);
      loadMockIntegrations();
    } catch (error) {
      console.error('Error loading integrations:', error);
      showError('Failed to load integrations');
      // Load mock data as fallback
      loadMockIntegrations();
    } finally {
      setLoading(false);
    }
  };

  const connectIntegration = async (integration: Integration, credentials: any) => {
    try {
      const endpoint = `/integrations/${integration.type}/${integration.id}/connect`;
      await apiClient.post(endpoint, credentials);
      showSuccess(`${integration.name} connected successfully`);
      loadIntegrations();
      setShowConnectModal(false);
    } catch (error) {
      console.error('Error connecting integration:', error);
      showError(`Failed to connect ${integration.name}`);
    }
  };

  const disconnectIntegration = async (integration: Integration) => {
    if (!confirm(`Are you sure you want to disconnect ${integration.name}?`)) return;

    try {
      const endpoint = `/integrations/${integration.type}/${integration.id}/disconnect`;
      await apiClient.post(endpoint, {});
      showSuccess(`${integration.name} disconnected`);
      loadIntegrations();
    } catch (error) {
      console.error('Error disconnecting integration:', error);
      showError(`Failed to disconnect ${integration.name}`);
    }
  };

  const filteredIntegrations = selectedType === 'all' 
    ? integrations 
    : integrations.filter(i => i.type === selectedType);

  const getStatusIcon = (integration: Integration) => {
    if (integration.connected) {
      return integration.status === 'error' 
        ? <AlertCircle className="w-5 h-5 text-red-500" />
        : <CheckCircle className="w-5 h-5 text-green-500" />;
    }
    return <Link className="w-5 h-5 text-neutral-400" />;
  };

  const getStatusText = (integration: Integration) => {
    if (!integration.connected) return 'Not connected';
    if (integration.status === 'error') return 'Connection error';
    if (integration.status === 'connecting') return 'Connecting...';
    return `Connected ${integration.connectedAt ? new Date(integration.connectedAt).toLocaleDateString() : ''}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900">Integration Hub</h2>
          <p className="text-neutral-600">Connect your favorite tools and services</p>
        </div>
        
        <button className="bg-sage hover:bg-sage/90 text-white px-4 py-2 rounded-lg flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>Request Integration</span>
        </button>
      </div>

      {/* Integration Type Filter */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
        <div className="flex flex-wrap gap-2">
          {integrationTypes.map((type) => (
            <button
              key={type.key}
              onClick={() => setSelectedType(type.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedType === type.key
                  ? 'bg-sage text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {type.label} ({type.count})
            </button>
          ))}
        </div>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIntegrations.map((integration) => (
          <div key={integration.id} className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="text-2xl">{integration.icon}</div>
                <div>
                  <h3 className="font-semibold text-neutral-900">{integration.name}</h3>
                  <span className="text-xs text-neutral-500 uppercase tracking-wide">
                    {integration.type}
                  </span>
                </div>
              </div>
              {getStatusIcon(integration)}
            </div>

            <p className="text-sm text-neutral-600 mb-4">{integration.description}</p>

            <div className="space-y-3">
              <div className="text-xs text-neutral-500">
                {getStatusText(integration)}
              </div>

              <div className="space-y-1">
                <div className="text-xs font-medium text-neutral-700 mb-2">Features:</div>
                {integration.features.slice(0, 3).map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2 text-xs text-neutral-600">
                    <Zap className="w-3 h-3 text-sage" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-neutral-200">
                {integration.connected ? (
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => {
                        setSelectedIntegration(integration);
                        setShowConnectModal(true);
                      }}
                      className="flex-1 px-3 py-2 border border-neutral-300 rounded-lg text-sm hover:bg-neutral-50"
                    >
                      <Settings className="w-4 h-4 inline mr-1" />
                      Configure
                    </button>
                    <button 
                      onClick={() => disconnectIntegration(integration)}
                      className="px-3 py-2 text-red-600 border border-red-300 rounded-lg text-sm hover:bg-red-50"
                    >
                      Disconnect
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => {
                      setSelectedIntegration(integration);
                      setShowConnectModal(true);
                    }}
                    className="w-full bg-sage hover:bg-sage/90 text-white py-2 rounded-lg text-sm font-medium"
                  >
                    Connect
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Connection Modal */}
      {showConnectModal && selectedIntegration && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">
              Connect {selectedIntegration.name}
            </h3>
            
            <p className="text-sm text-neutral-600 mb-6">
              {selectedIntegration.description}
            </p>

            {/* Mock connection form */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  API Key / Token
                </label>
                <input
                  type="password"
                  placeholder="Enter your API key..."
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-sage focus:border-transparent"
                />
              </div>

              {selectedIntegration.type === 'crm' && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Instance URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://your-instance.salesforce.com"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-sage focus:border-transparent"
                  />
                </div>
              )}
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowConnectModal(false)}
                className="flex-1 px-4 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                onClick={() => connectIntegration(selectedIntegration, {})}
                className="flex-1 bg-sage hover:bg-sage/90 text-white px-4 py-2 rounded-lg"
              >
                Connect
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IntegrationHub;
