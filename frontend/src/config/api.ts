export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Get auth token from localStorage
const getAuthToken = (): string | null => {
  try {
    const tokens = localStorage.getItem('auth_tokens');
    if (tokens) {
      const parsed = JSON.parse(tokens);
      return parsed.accessToken;
    }
  } catch (error) {
    console.error('Failed to parse auth tokens:', error);
  }
  return null;
};

// Create request headers with authentication
const createHeaders = (additionalHeaders: Record<string, string> = {}): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...additionalHeaders
  };

  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

// API client with error handling, retries, and authentication
export const apiClient = {
  get: async (url: string, options: RequestInit = {}) => {
    const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: createHeaders(),
      ...options
    });

    if (response.status === 401) {
      // Token expired or invalid - redirect to login
      localStorage.removeItem('auth_tokens');
      localStorage.removeItem('auth_user');
      window.location.href = '/login';
      throw new Error('Authentication required');
    }

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },

  post: async (url: string, data: any, options: RequestInit = {}) => {
    const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
    const response = await fetch(fullUrl, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(data),
      ...options
    });

    if (response.status === 401) {
      localStorage.removeItem('auth_tokens');
      localStorage.removeItem('auth_user');
      window.location.href = '/login';
      throw new Error('Authentication required');
    }

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },

  put: async (url: string, data: any, options: RequestInit = {}) => {
    const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
    const response = await fetch(fullUrl, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify(data),
      ...options
    });

    if (response.status === 401) {
      localStorage.removeItem('auth_tokens');
      localStorage.removeItem('auth_user');
      window.location.href = '/login';
      throw new Error('Authentication required');
    }

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },

  delete: async (url: string, options: RequestInit = {}) => {
    const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
    const response = await fetch(fullUrl, {
      method: 'DELETE',
      headers: createHeaders(),
      ...options
    });

    if (response.status === 401) {
      localStorage.removeItem('auth_tokens');
      localStorage.removeItem('auth_user');
      window.location.href = '/login';
      throw new Error('Authentication required');
    }

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },

  // Upload files with multipart/form-data
  upload: async (url: string, formData: FormData, options: RequestInit = {}) => {
    const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
    const headers: Record<string, string> = {};

    const token = getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(fullUrl, {
      method: 'POST',
      headers,
      body: formData,
      ...options
    });

    if (response.status === 401) {
      localStorage.removeItem('auth_tokens');
      localStorage.removeItem('auth_user');
      window.location.href = '/login';
      throw new Error('Authentication required');
    }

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
