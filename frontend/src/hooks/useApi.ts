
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
