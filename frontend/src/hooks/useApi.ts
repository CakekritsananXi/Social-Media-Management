
import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../config/api';
import { useToast } from './useToast';

interface UseApiOptions {
  immediate?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: Error) => void;
  retryAttempts?: number;
  retryDelay?: number;
}

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  lastFetch: Date | null;
}

export function useApi<T = any>(
  endpoint: string,
  options: UseApiOptions = {}
) {
  const {
    immediate = true,
    onSuccess,
    onError,
    retryAttempts = 3,
    retryDelay = 1000
  } = options;

  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null,
    lastFetch: null
  });

  const { addToast } = useToast();

  const execute = useCallback(async (customEndpoint?: string, requestOptions: any = {}) => {
    const url = customEndpoint || endpoint;
    
    setState(prev => ({ ...prev, loading: true, error: null }));

    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt <= retryAttempts; attempt++) {
      try {
        const response = await apiClient(url, {
          ...requestOptions,
          timeout: 10000, // 10 second timeout
        });

        setState({
          data: response,
          loading: false,
          error: null,
          lastFetch: new Date()
        });

        onSuccess?.(response);
        return response;
      } catch (error) {
        lastError = error as Error;
        
        // Don't retry on 4xx errors (client errors)
        if (error instanceof Error && error.message.includes('4')) {
          break;
        }

        // Wait before retrying (exponential backoff)
        if (attempt < retryAttempts) {
          await new Promise(resolve => setTimeout(resolve, retryDelay * Math.pow(2, attempt)));
        }
      }
    }

    setState(prev => ({ ...prev, loading: false, error: lastError }));
    onError?.(lastError!);
    
    // Show user-friendly error message
    if (lastError) {
      const errorMessage = getErrorMessage(lastError);
      addToast(errorMessage, 'error');
    }

    throw lastError;
  }, [endpoint, retryAttempts, retryDelay, onSuccess, onError, addToast]);

  const refetch = useCallback(() => execute(), [execute]);

  useEffect(() => {
    if (immediate && endpoint) {
      execute();
    }
  }, [immediate, execute]);

  return {
    ...state,
    execute,
    refetch,
    refresh: refetch
  };
}

// Specialized hooks for common operations
export function useContent(filters: any = {}) {
  const queryString = new URLSearchParams(filters).toString();
  const endpoint = `/content${queryString ? `?${queryString}` : ''}`;
  
  return useApi(endpoint, {
    immediate: true,
    onError: (error) => {
      console.error('Failed to fetch content:', error);
    }
  });
}

export function useAnalytics(timeRange: string = '7d') {
  return useApi(`/analytics?time_range=${timeRange}`, {
    immediate: true,
    onError: (error) => {
      console.error('Failed to fetch analytics:', error);
    }
  });
}

export function useCollaboration() {
  return useApi('/collaboration', {
    immediate: true,
    onError: (error) => {
      console.error('Failed to fetch collaboration data:', error);
    }
  });
}

export function useMutation<T = any>() {
  const [state, setState] = useState<{
    data: T | null;
    loading: boolean;
    error: Error | null;
  }>({
    data: null,
    loading: false,
    error: null
  });

  const { addToast } = useToast();

  const mutate = useCallback(async (
    endpoint: string,
    options: any = {}
  ) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await apiClient(endpoint, {
        method: 'POST',
        ...options
      });

      setState({
        data: response,
        loading: false,
        error: null
      });

      addToast('Operation completed successfully', 'success');
      return response;
    } catch (error) {
      const err = error as Error;
      setState(prev => ({ ...prev, loading: false, error: err }));
      
      const errorMessage = getErrorMessage(err);
      addToast(errorMessage, 'error');
      
      throw error;
    }
  }, [addToast]);

  return {
    ...state,
    mutate
  };
}

function getErrorMessage(error: Error): string {
  if (error.message.includes('Network Error')) {
    return 'Network error. Please check your connection and try again.';
  }
  
  if (error.message.includes('401')) {
    return 'Authentication required. Please log in again.';
  }
  
  if (error.message.includes('403')) {
    return 'You don\'t have permission to perform this action.';
  }
  
  if (error.message.includes('404')) {
    return 'The requested resource was not found.';
  }
  
  if (error.message.includes('429')) {
    return 'Too many requests. Please wait a moment and try again.';
  }
  
  if (error.message.includes('500')) {
    return 'Server error. Please try again later.';
  }
  
  return error.message || 'An unexpected error occurred.';
}

// Cache management
const cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

export function useCachedApi<T = any>(
  endpoint: string,
  ttl: number = 5 * 60 * 1000, // 5 minutes default
  options: UseApiOptions = {}
) {
  const cacheKey = endpoint + JSON.stringify(options);
  
  const getCachedData = useCallback(() => {
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }
    return null;
  }, [cacheKey]);

  const setCachedData = useCallback((data: any) => {
    cache.set(cacheKey, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }, [cacheKey, ttl]);

  const api = useApi<T>(endpoint, {
    ...options,
    immediate: false,
    onSuccess: (data) => {
      setCachedData(data);
      options.onSuccess?.(data);
    }
  });

  useEffect(() => {
    const cachedData = getCachedData();
    if (cachedData) {
      api.execute = async () => cachedData;
      setState(prev => ({ ...prev, data: cachedData, loading: false }));
    } else if (options.immediate !== false) {
      api.execute();
    }
  }, []);

  return api;
}
