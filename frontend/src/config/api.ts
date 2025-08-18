
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiConfig = {
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
};

// API endpoints
export const endpoints = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    profile: '/auth/profile',
    logout: '/auth/logout',
  },
  content: {
    list: '/content',
    create: '/content',
    update: (id: string) => `/content/${id}`,
    delete: (id: string) => `/content/${id}`,
    schedule: '/content/schedule',
  },
  analytics: {
    metrics: '/analytics/metrics',
    performance: '/analytics/performance',
    sentiment: '/analytics/sentiment',
    predictions: '/analytics/predictions',
  },
  calendar: {
    events: '/calendar/events',
    schedule: '/calendar/schedule',
  },
  collaboration: {
    team: '/collaboration/team',
    projects: '/collaboration/projects',
    activity: '/collaboration/activity',
  },
  library: {
    assets: '/library/assets',
    folders: '/library/folders',
    upload: '/library/upload',
  },
  strategy: {
    pillars: '/strategy/pillars',
    goals: '/strategy/goals',
    briefs: '/strategy/briefs',
  },
};

// HTTP client utility
export class ApiClient {
  private baseURL: string;
  
  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
