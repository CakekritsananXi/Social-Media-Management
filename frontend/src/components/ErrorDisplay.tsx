
import React from 'react';
import { AlertTriangle, RefreshCw, Wifi, Server } from 'lucide-react';

interface ErrorDisplayProps {
  error: {
    message: string;
    status?: number;
    code?: string;
  };
  onRetry?: () => void;
  className?: string;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, onRetry, className = '' }) => {
  const getErrorIcon = () => {
    if (error.code === 'NETWORK_ERROR') return Wifi;
    if (error.status && error.status >= 500) return Server;
    return AlertTriangle;
  };

  const getErrorTitle = () => {
    if (error.code === 'NETWORK_ERROR') return 'Connection Error';
    if (error.status === 404) return 'Not Found';
    if (error.status && error.status >= 500) return 'Server Error';
    return 'Error';
  };

  const getErrorDescription = () => {
    if (error.code === 'NETWORK_ERROR') {
      return 'Unable to connect to the server. Please check your internet connection.';
    }
    if (error.status === 404) {
      return 'The requested resource could not be found.';
    }
    if (error.status && error.status >= 500) {
      return 'There seems to be a problem with our servers. Please try again later.';
    }
    return error.message;
  };

  const Icon = getErrorIcon();

  return (
    <div className={`text-center p-6 ${className}`}>
      <Icon className="mx-auto h-12 w-12 text-red-500 mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        {getErrorTitle()}
      </h3>
      <p className="text-gray-600 mb-4">
        {getErrorDescription()}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorDisplay;
