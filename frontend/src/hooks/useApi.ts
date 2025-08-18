import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../config/api';

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>(endpoint: string, dependencies: any[] = []) {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: true,
    error: null,
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const data = await apiClient.get<T>(endpoint);
      setState({ data, loading: false, error: null });
    } catch (error) {
      setState({ 
        data: null, 
        loading: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }, [endpoint]);

  useEffect(() => {
    fetchData();
  }, [fetchData, ...dependencies]);

  return { ...state, refetch: fetchData };
}

export function useApiMutation<T, U = any>() {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const mutate = useCallback(async (
    endpoint: string, 
    method: 'POST' | 'PUT' | 'DELETE' = 'POST',
    data?: U
  ) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      let result;
      switch (method) {
        case 'POST':
          result = await apiClient.post<T>(endpoint, data);
          break;
        case 'PUT':
          result = await apiClient.put<T>(endpoint, data);
          break;
        case 'DELETE':
          result = await apiClient.delete<T>(endpoint);
          break;
      }

      setState({ data: result, loading: false, error: null });
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setState({ 
        data: null, 
        loading: false, 
        error: errorMessage 
      });
      throw error;
    }
  }, []);

  return { ...state, mutate };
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