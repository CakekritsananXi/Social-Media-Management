
import React, { useState, useEffect } from 'react';
import { Activity, Zap, Clock, Database, Cpu, HardDrive } from 'lucide-react';
import { PerformanceMonitor as PerfMonitor, analyzeBundleSize, getMemoryUsage } from '../../utils/performance';

interface PerformanceMetrics {
  renders: Record<string, any>;
  apis: Record<string, any>;
  bundle: any;
  memory: any;
}

export const PerformanceMonitor: React.FC = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    renders: {},
    apis: {},
    bundle: null,
    memory: null
  });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updateMetrics = () => {
      const monitor = PerfMonitor.getInstance();
      const allMetrics = monitor.getAllMetrics();
      
      const renders = Object.keys(allMetrics)
        .filter(key => key.startsWith('render_'))
        .reduce((acc, key) => {
          acc[key.replace('render_', '')] = allMetrics[key];
          return acc;
        }, {} as Record<string, any>);

      const apis = Object.keys(allMetrics)
        .filter(key => key.startsWith('api_'))
        .reduce((acc, key) => {
          acc[key.replace('api_', '')] = allMetrics[key];
          return acc;
        }, {} as Record<string, any>);

      setMetrics({
        renders,
        apis,
        bundle: analyzeBundleSize(),
        memory: getMemoryUsage()
      });
    };

    if (isVisible) {
      updateMetrics();
      const interval = setInterval(updateMetrics, 2000);
      return () => clearInterval(interval);
    }
  }, [isVisible]);

  // Show only in development mode
  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setIsVisible(!isVisible)}
        className="fixed bottom-4 right-4 z-50 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors"
        title="Toggle Performance Monitor"
      >
        <Activity className="w-5 h-5" />
      </button>

      {/* Performance panel */}
      {isVisible && (
        <div className="fixed bottom-20 right-4 w-96 max-h-96 bg-white rounded-lg shadow-xl border border-neutral-200 overflow-hidden z-40">
          <div className="bg-blue-600 text-white p-3 flex items-center justify-between">
            <h3 className="font-semibold flex items-center">
              <Zap className="w-4 h-4 mr-2" />
              Performance Monitor
            </h3>
            <button
              onClick={() => setIsVisible(false)}
              className="text-white hover:text-neutral-200"
            >
              ×
            </button>
          </div>

          <div className="p-4 max-h-80 overflow-y-auto">
            {/* Bundle Performance */}
            {metrics.bundle && (
              <div className="mb-4">
                <h4 className="font-medium text-neutral-900 mb-2 flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  Load Performance
                </h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Total Load Time:</span>
                    <span className="font-mono">{Math.round(metrics.bundle.totalLoadTime)}ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span>DOM Content Loaded:</span>
                    <span className="font-mono">{Math.round(metrics.bundle.domContentLoaded)}ms</span>
                  </div>
                  {metrics.bundle.firstContentfulPaint && (
                    <div className="flex justify-between">
                      <span>First Contentful Paint:</span>
                      <span className="font-mono">{Math.round(metrics.bundle.firstContentfulPaint)}ms</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Memory Usage */}
            {metrics.memory && (
              <div className="mb-4">
                <h4 className="font-medium text-neutral-900 mb-2 flex items-center">
                  <HardDrive className="w-4 h-4 mr-2" />
                  Memory Usage
                </h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Used:</span>
                    <span className="font-mono">{Math.round(metrics.memory.used / 1024 / 1024)}MB</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total:</span>
                    <span className="font-mono">{Math.round(metrics.memory.total / 1024 / 1024)}MB</span>
                  </div>
                  <div className="w-full bg-neutral-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{
                        width: `${(metrics.memory.used / metrics.memory.total) * 100}%`
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Component Render Times */}
            {Object.keys(metrics.renders).length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-neutral-900 mb-2 flex items-center">
                  <Cpu className="w-4 h-4 mr-2" />
                  Component Performance
                </h4>
                <div className="space-y-1 text-sm max-h-32 overflow-y-auto">
                  {Object.entries(metrics.renders).map(([component, data]: [string, any]) => (
                    <div key={component} className="flex justify-between">
                      <span className="truncate">{component}:</span>
                      <span className="font-mono ml-2">{data.avg?.toFixed(1)}ms</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* API Performance */}
            {Object.keys(metrics.apis).length > 0 && (
              <div>
                <h4 className="font-medium text-neutral-900 mb-2 flex items-center">
                  <Database className="w-4 h-4 mr-2" />
                  API Performance
                </h4>
                <div className="space-y-1 text-sm max-h-32 overflow-y-auto">
                  {Object.entries(metrics.apis).map(([endpoint, data]: [string, any]) => (
                    <div key={endpoint} className="flex justify-between">
                      <span className="truncate">{endpoint}:</span>
                      <span className="font-mono ml-2">{data.avg?.toFixed(0)}ms</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default PerformanceMonitor;
