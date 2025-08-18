import React, { useState, useEffect } from 'react';
import { Cookie, Shield, Settings, X, Check, AlertCircle } from 'lucide-react';

interface CookieCategory {
  id: string;
  name: string;
  description: string;
  required: boolean;
  enabled: boolean;
  cookies: CookieInfo[];
}

interface CookieInfo {
  name: string;
  purpose: string;
  duration: string;
  provider: string;
  type: 'essential' | 'analytics' | 'marketing' | 'preferences';
}

interface ConsentSettings {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
  timestamp: number;
  version: string;
}

const CookieConsent: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [consent, setConsent] = useState<ConsentSettings>({
    essential: true, // Always required
    analytics: false,
    marketing: false,
    preferences: false,
    timestamp: 0,
    version: '1.0'
  });

  const cookieCategories: CookieCategory[] = [
    {
      id: 'essential',
      name: 'Essential Cookies',
      description: 'These cookies are necessary for the website to function and cannot be switched off. They are usually only set in response to actions made by you which amount to a request for services.',
      required: true,
      enabled: consent.essential,
      cookies: [
        {
          name: 'auth_tokens',
          purpose: 'Store authentication tokens for user login',
          duration: '30 days',
          provider: 'First Party',
          type: 'essential'
        },
        {
          name: 'csrf_token',
          purpose: 'Protect against cross-site request forgery attacks',
          duration: 'Session',
          provider: 'First Party',
          type: 'essential'
        },
        {
          name: 'session_id',
          purpose: 'Maintain user session state',
          duration: 'Session',
          provider: 'First Party',
          type: 'essential'
        }
      ]
    },
    {
      id: 'analytics',
      name: 'Analytics Cookies',
      description: 'These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously.',
      required: false,
      enabled: consent.analytics,
      cookies: [
        {
          name: '_ga',
          purpose: 'Distinguish unique users and sessions',
          duration: '2 years',
          provider: 'Google Analytics',
          type: 'analytics'
        },
        {
          name: '_gid',
          purpose: 'Distinguish unique users',
          duration: '24 hours',
          provider: 'Google Analytics',
          type: 'analytics'
        },
        {
          name: 'analytics_session',
          purpose: 'Track user interactions for analytics',
          duration: '30 minutes',
          provider: 'First Party',
          type: 'analytics'
        }
      ]
    },
    {
      id: 'marketing',
      name: 'Marketing Cookies',
      description: 'These cookies are used to track visitors across websites and display relevant advertisements.',
      required: false,
      enabled: consent.marketing,
      cookies: [
        {
          name: '_fbp',
          purpose: 'Facebook Pixel for advertising',
          duration: '90 days',
          provider: 'Facebook',
          type: 'marketing'
        },
        {
          name: 'linkedin_insight',
          purpose: 'LinkedIn advertising and analytics',
          duration: '1 year',
          provider: 'LinkedIn',
          type: 'marketing'
        }
      ]
    },
    {
      id: 'preferences',
      name: 'Preference Cookies',
      description: 'These cookies remember your preferences and settings to provide a personalized experience.',
      required: false,
      enabled: consent.preferences,
      cookies: [
        {
          name: 'theme_preference',
          purpose: 'Remember user theme settings (light/dark)',
          duration: '1 year',
          provider: 'First Party',
          type: 'preferences'
        },
        {
          name: 'language_preference',
          purpose: 'Remember user language selection',
          duration: '1 year',
          provider: 'First Party',
          type: 'preferences'
        },
        {
          name: 'notification_settings',
          purpose: 'Remember notification preferences',
          duration: '6 months',
          provider: 'First Party',
          type: 'preferences'
        }
      ]
    }
  ];

  useEffect(() => {
    // Check if user has already provided consent
    const storedConsent = localStorage.getItem('cookie_consent');
    if (storedConsent) {
      try {
        const parsed = JSON.parse(storedConsent);
        setConsent(parsed);
        applyCookieSettings(parsed);
      } catch (error) {
        console.error('Failed to parse stored consent:', error);
        setShowBanner(true);
      }
    } else {
      setShowBanner(true);
    }
  }, []);

  const applyCookieSettings = (settings: ConsentSettings) => {
    // Apply analytics cookies
    if (settings.analytics) {
      // Initialize Google Analytics
      if (typeof gtag !== 'undefined') {
        gtag('consent', 'update', {
          analytics_storage: 'granted'
        });
      }
    } else {
      // Disable analytics
      if (typeof gtag !== 'undefined') {
        gtag('consent', 'update', {
          analytics_storage: 'denied'
        });
      }
    }

    // Apply marketing cookies
    if (settings.marketing) {
      // Initialize marketing tools
      if (typeof fbq !== 'undefined') {
        fbq('consent', 'grant');
      }
    } else {
      // Disable marketing
      if (typeof fbq !== 'undefined') {
        fbq('consent', 'revoke');
      }
    }

    // Remove unwanted cookies if consent is withdrawn
    if (!settings.analytics) {
      removeCookies(['_ga', '_gid', 'analytics_session']);
    }
    if (!settings.marketing) {
      removeCookies(['_fbp', 'linkedin_insight']);
    }
    if (!settings.preferences) {
      removeCookies(['theme_preference', 'language_preference', 'notification_settings']);
    }
  };

  const removeCookies = (cookieNames: string[]) => {
    cookieNames.forEach(name => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${window.location.hostname};`;
    });
  };

  const saveConsent = (newConsent: ConsentSettings) => {
    const consentWithTimestamp = {
      ...newConsent,
      timestamp: Date.now(),
      version: '1.0'
    };

    localStorage.setItem('cookie_consent', JSON.stringify(consentWithTimestamp));
    setConsent(consentWithTimestamp);
    applyCookieSettings(consentWithTimestamp);
    setShowBanner(false);
    setShowSettings(false);

    // Send consent to analytics for compliance tracking
    if (typeof gtag !== 'undefined') {
      gtag('event', 'cookie_consent', {
        event_category: 'compliance',
        analytics: newConsent.analytics,
        marketing: newConsent.marketing,
        preferences: newConsent.preferences
      });
    }
  };

  const acceptAll = () => {
    saveConsent({
      essential: true,
      analytics: true,
      marketing: true,
      preferences: true,
      timestamp: Date.now(),
      version: '1.0'
    });
  };

  const acceptEssentialOnly = () => {
    saveConsent({
      essential: true,
      analytics: false,
      marketing: false,
      preferences: false,
      timestamp: Date.now(),
      version: '1.0'
    });
  };

  const handleCategoryToggle = (categoryId: string, enabled: boolean) => {
    if (categoryId === 'essential') return; // Cannot toggle essential cookies
    
    setConsent(prev => ({
      ...prev,
      [categoryId]: enabled
    }));
  };

  const saveCustomSettings = () => {
    saveConsent(consent);
  };

  if (!showBanner && !showSettings) {
    return null;
  }

  return (
    <>
      {/* Cookie Consent Banner */}
      {showBanner && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-neutral-200 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <Cookie className="w-6 h-6 text-sage" />
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                  We use cookies to improve your experience
                </h3>
                <p className="text-sm text-neutral-600 mb-4">
                  We use cookies and similar technologies to analyze website traffic, personalize content, 
                  and provide social media features. You can manage your preferences or learn more in our{' '}
                  <a href="/privacy-policy" className="text-sage hover:text-sage/80 underline">
                    Privacy Policy
                  </a>.
                </p>
                
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={acceptAll}
                    className="bg-sage hover:bg-sage/90 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                  >
                    Accept All
                  </button>
                  
                  <button
                    onClick={acceptEssentialOnly}
                    className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-6 py-2 rounded-lg font-medium transition-colors"
                  >
                    Essential Only
                  </button>
                  
                  <button
                    onClick={() => setShowSettings(true)}
                    className="border border-neutral-300 hover:bg-neutral-50 text-neutral-700 px-6 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Customize</span>
                  </button>
                </div>
              </div>
              
              <button
                onClick={() => setShowBanner(false)}
                className="flex-shrink-0 text-neutral-400 hover:text-neutral-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cookie Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-neutral-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-neutral-900 mb-2">Cookie Settings</h2>
                  <p className="text-neutral-600">
                    Manage your cookie preferences. You can enable or disable different types of cookies below.
                  </p>
                </div>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-neutral-400 hover:text-neutral-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {cookieCategories.map((category) => (
                <div key={category.id} className="border border-neutral-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <Shield className="w-5 h-5 text-sage" />
                      <h3 className="text-lg font-semibold text-neutral-900">
                        {category.name}
                      </h3>
                      {category.required && (
                        <span className="bg-sage/10 text-sage text-xs px-2 py-1 rounded-full font-medium">
                          Required
                        </span>
                      )}
                    </div>
                    
                    <button
                      onClick={() => handleCategoryToggle(category.id, !category.enabled)}
                      disabled={category.required}
                      className={`w-12 h-6 rounded-full flex items-center transition-colors ${
                        category.enabled ? 'bg-sage' : 'bg-neutral-300'
                      } ${category.required ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                        category.enabled ? 'translate-x-7' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                  
                  <p className="text-sm text-neutral-600 mb-4">
                    {category.description}
                  </p>
                  
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-neutral-700">Cookies in this category:</h4>
                    {category.cookies.map((cookie, index) => (
                      <div key={index} className="bg-neutral-50 rounded-lg p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                          <div>
                            <span className="font-medium text-neutral-700">Name:</span>
                            <span className="text-neutral-600 ml-2">{cookie.name}</span>
                          </div>
                          <div>
                            <span className="font-medium text-neutral-700">Duration:</span>
                            <span className="text-neutral-600 ml-2">{cookie.duration}</span>
                          </div>
                          <div>
                            <span className="font-medium text-neutral-700">Provider:</span>
                            <span className="text-neutral-600 ml-2">{cookie.provider}</span>
                          </div>
                          <div>
                            <span className="font-medium text-neutral-700">Type:</span>
                            <span className="text-neutral-600 ml-2 capitalize">{cookie.type}</span>
                          </div>
                          <div className="md:col-span-2">
                            <span className="font-medium text-neutral-700">Purpose:</span>
                            <span className="text-neutral-600 ml-2">{cookie.purpose}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 border-t border-neutral-200 bg-neutral-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-neutral-600">
                  <p className="flex items-center space-x-1">
                    <AlertCircle className="w-4 h-4" />
                    <span>Changes will be applied immediately</span>
                  </p>
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowSettings(false)}
                    className="px-6 py-2 border border-neutral-300 rounded-lg hover:bg-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveCustomSettings}
                    className="bg-sage hover:bg-sage/90 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Preferences</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CookieConsent;
