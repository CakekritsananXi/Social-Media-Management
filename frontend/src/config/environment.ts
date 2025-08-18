
interface Environment {
  apiUrl: string;
  isDevelopment: boolean;
  isProduction: boolean;
  enableMockData: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

const environment: Environment = {
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  enableMockData: import.meta.env.VITE_ENABLE_MOCK_DATA === 'true',
  logLevel: (import.meta.env.VITE_LOG_LEVEL as Environment['logLevel']) || 'info',
};

export default environment;
