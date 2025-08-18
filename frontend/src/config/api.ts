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

interface ApiResponse<T = any> {
  data: T;
  message?: string;
  status: number;
}

interface ApiError extends Error {
  status?: number;
  code?: string;
  response?: any;
}

class ApiClient {
  private baseURL: string;
  private requestInterceptors: Array<(config: RequestInit) => RequestInit> = [];
  private responseInterceptors: Array<(response: Response) => Response> = [];

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  addRequestInterceptor(interceptor: (config: RequestInit) => RequestInit) {
    this.requestInterceptors.push(interceptor);
  }

  addResponseInterceptor(interceptor: (response: Response) => Response) {
    this.responseInterceptors.push(interceptor);
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseURL}${endpoint}`;

    let config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Apply request interceptors
    for (const interceptor of this.requestInterceptors) {
      config = interceptor(config);
    }

    try {
      let response = await fetch(url, config);

      // Apply response interceptors
      for (const interceptor of this.responseInterceptors) {
        response = interceptor(response);
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const error: ApiError = new Error(
          errorData.message || `HTTP error! status: ${response.status}`
        );
        error.status = response.status;
        error.code = errorData.code;
        error.response = response;
        throw error;
      }

      const data = await response.json();
      return data.data || data; // Handle both wrapped and unwrapped responses
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        // Network error
        const networkError: ApiError = new Error('Network error. Please check your connection.');
        networkError.code = 'NETWORK_ERROR';
        throw networkError;
      }
      throw error;
    }
  }

  async get(endpoint: string) {
    return this.request(endpoint, { method: 'GET' });
  }

  async post(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async patch(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async delete(endpoint: string) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  // File upload method
  async upload(endpoint: string, file: File, additionalData?: Record<string, any>) {
    const formData = new FormData();
    formData.append('file', file);

    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, String(value));
      });
    }

    return this.request(endpoint, {
      method: 'POST',
      body: formData,
      headers: {}, // Remove Content-Type to let browser set boundary
    });
  }
}

const api = new ApiClient(API_BASE_URL);

// Add authentication interceptor
api.addRequestInterceptor((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  return config;
});

export const apiClient = api;
export { api };
export default api;