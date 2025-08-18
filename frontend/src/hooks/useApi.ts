import { useState, useEffect, useCallback } from 'react';
import { ApiClient } from '../config/api';

interface UseApiOptions {
  autoFetch?: boolean;
  dependencies?: any[];
  retryCount?: number;
  retryDelay?: number;
}

interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

export function useApi<T>(endpoint: string, options: UseApiOptions = {}) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [retryAttempt, setRetryAttempt] = useState(0);

  const { autoFetch = true, dependencies = [], retryCount = 3, retryDelay = 1000 } = options;

  const handleError = useCallback((err: any): ApiError => {
    if (err.response) {
      // Server responded with error status
      return {
        message: err.response.data?.message || `Server error: ${err.response.status}`,
        status: err.response.status,
        code: err.response.data?.code
      };
    } else if (err.request) {
      // Network error
      return {
        message: 'Network error. Please check your connection.',
        code: 'NETWORK_ERROR'
      };
    } else {
      // Other error
      return {
        message: err.message || 'An unexpected error occurred',
        code: 'UNKNOWN_ERROR'
      };
    }
  }, []);

  const fetchData = useCallback(async (attempt = 0) => {
    try {
      setLoading(true);
      setError(null);
      const response = await ApiClient.get(endpoint);
      setData(response);
      setRetryAttempt(0);
    } catch (err) {
      const apiError = handleError(err);

      // Retry logic for network errors or 5xx errors
      if (attempt < retryCount && (
        apiError.code === 'NETWORK_ERROR' || 
        (apiError.status && apiError.status >= 500)
      )) {
        setTimeout(() => {
          setRetryAttempt(attempt + 1);
          fetchData(attempt + 1);
        }, retryDelay * Math.pow(2, attempt)); // Exponential backoff
      } else {
        setError(apiError);
      }
    } finally {
      setLoading(false);
    }
  }, [endpoint, retryCount, retryDelay, handleError]);

  const mutate = async (method: 'POST' | 'PUT' | 'DELETE', payload?: any) => {
    try {
      setLoading(true);
      setError(null);
      let response;

      switch (method) {
        case 'POST':
          response = await ApiClient.post(endpoint, payload);
          break;
        case 'PUT':
          response = await ApiClient.put(endpoint, payload);
          break;
        case 'DELETE':
          response = await ApiClient.delete(endpoint);
          break;
      }

      setData(response);
      return response;
    } catch (err) {
      const apiError = handleError(err);
      setError(apiError);
      throw apiError;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoFetch) {
      fetchData();
    }
  }, [autoFetch, ...dependencies]);

  return {
    data,
    loading,
    error,
    retryAttempt,
    refetch: fetchData,
    mutate,
    clearError: () => setError(null)
  };
}

// Specific hooks for different data types
export const useAnalytics = () => useApi('/analytics/metrics');
export const useContent = () => useApi('/content');
export const useCalendarEvents = () => useApi('/calendar/events');
export const useTeamMembers = () => useApi('/collaboration/team');
export const useAssets = () => useApi('/library/assets');
export const useStrategicGoals = () => useApi('/strategy/goals');

// --- Mocking API_BASE_URL for the example ---
// In a real application, this would be imported from a config file.
const API_BASE_URL = 'http://localhost:3000'; 

// The user's request was to replace the entire useApi definition with a new one that includes social media and AI integrations.
// The original useApi hook definition is replaced below.

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apiCall = useCallback(async (endpoint: string, options: RequestInit = {}) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Social Media Integration
  const publishContent = useCallback(async (contentId: string, platforms: string[]) => {
    return apiCall('/api/content/publish', {
      method: 'POST',
      body: JSON.stringify({ contentId, platforms }),
    });
  }, [apiCall]);

  const scheduleContent = useCallback(async (contentId: string, platforms: string[], scheduledDate: string) => {
    return apiCall('/api/content/schedule', {
      method: 'POST',
      body: JSON.stringify({ contentId, platforms, scheduledDate }),
    });
  }, [apiCall]);

  const getSocialAnalytics = useCallback(async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    return apiCall(`/api/content/social-analytics?${params.toString()}`);
  }, [apiCall]);

  // AI Integration
  const generateAIContent = useCallback(async (prompt: string, options: any = {}) => {
    return apiCall('/api/content/ai/generate', {
      method: 'POST',
      body: JSON.stringify({ prompt, options }),
    });
  }, [apiCall]);

  const generateContentVariations = useCallback(async (content: string, count: number = 3) => {
    return apiCall('/api/content/ai/variations', {
      method: 'POST',
      body: JSON.stringify({ content, count }),
    });
  }, [apiCall]);

  const optimizeForPlatform = useCallback(async (content: string, platform: string) => {
    return apiCall('/api/content/ai/optimize', {
      method: 'POST',
      body: JSON.stringify({ content, platform }),
    });
  }, [apiCall]);

  const generateHashtags = useCallback(async (content: string, platform?: string, count: number = 10) => {
    return apiCall('/api/content/ai/hashtags', {
      method: 'POST',
      body: JSON.stringify({ content, platform, count }),
    });
  }, [apiCall]);

  const analyzeContent = useCallback(async (content: string) => {
    return apiCall('/api/content/ai/analyze', {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  }, [apiCall]);

  return { 
    apiCall, 
    loading, 
    error,
    // Social Media
    publishContent,
    scheduleContent,
    getSocialAnalytics,
    // AI Features
    generateAIContent,
    generateContentVariations,
    optimizeForPlatform,
    generateHashtags,
    analyzeContent
  };
};