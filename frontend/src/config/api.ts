export const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-production-api.com/api'
  : 'http://localhost:5000/api';

// API Client class for making requests
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;

    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    const response = await fetch(url, { ...defaultOptions, ...options });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint);
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
    });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);

export const API_ENDPOINTS = {
  // Authentication
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    register: '/auth/register',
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