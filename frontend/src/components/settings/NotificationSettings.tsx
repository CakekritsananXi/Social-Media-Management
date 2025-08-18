import React, { useState, useEffect } from 'react';
import { Bell, Mail, MessageSquare, Users, Smartphone, Check, X, AlertCircle } from 'lucide-react';
import { apiClient } from '../../config/api';
import { useToast } from '../../hooks/useToast';

interface NotificationPreferences {
  email: boolean;
  slack: boolean;
  teams: boolean;
  push: boolean;
  deadlines: boolean;
  approvals: boolean;
  publications: boolean;
  slackWebhook?: string;
  teamsWebhook?: string;
}

const NotificationSettings = () => {
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    email: true,
    slack: false,
    teams: false,
    push: false,
    deadlines: true,
    approvals: true,
    publications: true
  });
  const [testingChannel, setTestingChannel] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { showSuccess, showError } = useToast();

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/notifications/preferences');
      if (response) {
        setPreferences(response);
      }
    } catch (error) {
      console.error('Error loading notification preferences:', error);
      showError('Failed to load notification preferences');
    } finally {
      setLoading(false);
    }
  };

  const updatePreferences = async (newPreferences: Partial<NotificationPreferences>) => {
    try {
      const updatedPreferences = { ...preferences, ...newPreferences };
      await apiClient.put('/notifications/preferences', updatedPreferences);
      setPreferences(updatedPreferences);
      showSuccess('Notification preferences updated');
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      showError('Failed to update notification preferences');
    }
  };

  const sendTestNotification = async (channel: string) => {
    try {
      setTestingChannel(channel);
      await apiClient.post('/notifications/test', {
        type: 'deadline_reminder',
        channel
      });
      showSuccess(`Test notification sent via ${channel}`);
    } catch (error) {
      console.error('Error sending test notification:', error);
      showError(`Failed to send test notification via ${channel}`);
    } finally {
      setTestingChannel(null);
    }
  };

  const notificationChannels = [
    {
      key: 'email',
      title: 'Email Notifications',
      description: 'Receive notifications via email',
      icon: Mail,
      enabled: preferences.email
    },
    {
      key: 'slack',
      title: 'Slack Integration',
      description: 'Send notifications to Slack channels',
      icon: MessageSquare,
      enabled: preferences.slack,
      webhook: preferences.slackWebhook
    },
    {
      key: 'teams',
      title: 'Microsoft Teams',
      description: 'Send notifications to Teams channels',
      icon: Users,
      enabled: preferences.teams,
      webhook: preferences.teamsWebhook
    },
    {
      key: 'push',
      title: 'Push Notifications',
      description: 'Browser and mobile push notifications',
      icon: Smartphone,
      enabled: preferences.push,
      comingSoon: true
    }
  ];

  const notificationTypes = [
    {
      key: 'deadlines',
      title: 'Deadline Reminders',
      description: 'Get notified about upcoming content deadlines',
      enabled: preferences.deadlines
    },
    {
      key: 'approvals',
      title: 'Approval Requests',
      description: 'Notifications for content requiring approval',
      enabled: preferences.approvals
    },
    {
      key: 'publications',
      title: 'Publication Updates',
      description: 'Notifications when content is published',
      enabled: preferences.publications
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-medium text-neutral-900 mb-2">Notification Channels</h3>
        <p className="text-sm text-neutral-600 mb-4">
          Choose how you want to receive notifications
        </p>

        <div className="space-y-4">
          {notificationChannels.map((channel) => {
            const Icon = channel.icon;
            return (
              <div key={channel.key} className="bg-white border border-neutral-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${channel.enabled ? 'bg-sage/10 text-sage' : 'bg-neutral-100 text-neutral-400'}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-medium text-neutral-900">{channel.title}</h4>
                      <p className="text-sm text-neutral-600">{channel.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {channel.enabled && !channel.comingSoon && (
                      <button
                        onClick={() => sendTestNotification(channel.key)}
                        disabled={testingChannel === channel.key}
                        className="text-sm text-sage hover:text-sage/80 disabled:opacity-50"
                      >
                        {testingChannel === channel.key ? 'Testing...' : 'Test'}
                      </button>
                    )}

                    {channel.comingSoon ? (
                      <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-1 rounded">
                        Coming Soon
                      </span>
                    ) : (
                      <button
                        onClick={() => updatePreferences({ [channel.key]: !channel.enabled })}
                        className={`w-10 h-6 rounded-full flex items-center transition-colors ${
                          channel.enabled ? 'bg-sage' : 'bg-neutral-300'
                        }`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                          channel.enabled ? 'translate-x-5' : 'translate-x-1'
                        }`} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Webhook configuration */}
                {channel.enabled && channel.webhook !== undefined && !channel.comingSoon && (
                  <div className="mt-3 pt-3 border-t border-neutral-100">
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Webhook URL
                    </label>
                    <input
                      type="url"
                      value={channel.webhook || ''}
                      onChange={(e) => updatePreferences({ 
                        [`${channel.key}Webhook`]: e.target.value 
                      })}
                      placeholder={`Enter your ${channel.title} webhook URL`}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-sage focus:border-transparent"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium text-neutral-900 mb-2">Notification Types</h3>
        <p className="text-sm text-neutral-600 mb-4">
          Select which types of notifications you want to receive
        </p>

        <div className="space-y-3">
          {notificationTypes.map((type) => (
            <div key={type.key} className="flex items-center justify-between p-4 bg-white border border-neutral-200 rounded-lg">
              <div>
                <h4 className="font-medium text-neutral-900">{type.title}</h4>
                <p className="text-sm text-neutral-600">{type.description}</p>
              </div>

              <button
                onClick={() => updatePreferences({ [type.key]: !type.enabled })}
                className={`w-10 h-6 rounded-full flex items-center transition-colors ${
                  type.enabled ? 'bg-sage' : 'bg-neutral-300'
                }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                  type.enabled ? 'translate-x-5' : 'translate-x-1'
                }`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Info box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-900">Notification Tips</h4>
            <ul className="text-sm text-blue-800 mt-2 space-y-1">
              <li>• Use webhooks to integrate with your team's communication tools</li>
              <li>• Test notifications to ensure they're working correctly</li>
              <li>• You can customize notification frequency in your account settings</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;
