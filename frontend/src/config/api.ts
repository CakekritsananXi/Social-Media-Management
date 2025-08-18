export const API_BASE_URL = process.env.VITE_API_URL || 'http://localhost:5000/api';

// API client with error handling and retries
export const apiClient = async (endpoint: string, options: any = {}) => {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, defaultOptions);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
};

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Simple API client
export const apiClient = {
  get: async (url: string) => {
    const response = await fetch(`${API_BASE_URL}${url}`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },
  post: async (url: string, data: any) => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },
  put: async (url: string, data: any) => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },
  delete: async (url: string) => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  }
};

export const API_ENDPOINTS = {
  // Authentication
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    profile: '/auth/profile'
  },

  // Content Management
  content: {
    list: '/content',
    create: '/content',
    update: '/content',
    delete: '/content',
    schedule: '/content/schedule',
    publish: '/content/publish',
    templates: '/content/templates'
  },

  // Analytics
  analytics: {
    overview: '/analytics/overview',
    performance: '/analytics/performance',
    insights: '/analytics/insights',
    sentiment: '/analytics/sentiment'
  },

  // Calendar
  calendar: {
    events: '/calendar/events',
    create: '/calendar/events',
    update: '/calendar/events',
    delete: '/calendar/events',
    series: '/calendar/content-series',
    campaigns: '/calendar/campaigns',
    resources: '/calendar/resources'
  },

  // Collaboration
  collaboration: {
    teams: '/collaboration/teams',
    projects: '/collaboration/projects',
    activity: '/collaboration/activity'
  },

  // Library
  library: {
    assets: '/library/assets',
    upload: '/library/upload',
    folders: '/library/folders'
  },

  // Strategy
  strategy: {
    pillars: '/strategy/pillars',
    goals: '/strategy/goals',
    briefs: '/strategy/briefs'
  },

  // AI Services
  ai: {
    generate: '/ai/generate',
    analyze: '/ai/analyze',
    suggestions: '/ai/suggestions'
  },

  // Workflows
  workflows: {
    list: '/workflows',
    create: '/workflows',
    update: '/workflows',
    execute: '/workflows/execute'
  },

  // Tasks
  tasks: {
    list: '/tasks',
    create: '/tasks',
    update: '/tasks',
    delete: '/tasks'
  },

  // Goals
  goals: {
    list: '/goals',
    create: '/goals',
    update: '/goals',
    delete: '/goals'
  },

  // Integrations
  integrations: {
    list: '/integrations',
    connect: '/integrations/connect',
    disconnect: '/integrations/disconnect',
    status: '/integrations/status'
  }
};