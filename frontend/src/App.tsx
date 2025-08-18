import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Ideation from './pages/Ideation';
import Tracking from './pages/Tracking';
import Integrations from './pages/Integrations';
import Library from './pages/Library';
import Analytics from './pages/Analytics';
import Collaboration from './pages/Collaboration';
import Strategy from './pages/Strategy';
import Settings from './pages/Settings';
import ErrorBoundary from './components/ErrorBoundary';
import ToastContainer from './components/ToastContainer';
import PerformanceMonitor from './components/performance/PerformanceMonitor';
import { useToast } from './hooks/useToast';

function App() {
  const { toasts, removeToast } = useToast();

  return (
    <DndProvider backend={HTML5Backend}>
      <Router>
        <ErrorBoundary>
          <div className="min-h-screen bg-cream">
            <Navigation />
            <main className="transition-all duration-300 ease-in-out">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/calendar" element={<Calendar />} />
                <Route path="/ideation" element={<Ideation />} />
                <Route path="/strategy" element={<Strategy />} />
                <Route path="/tracking" element={<Tracking />} />
                <Route path="/integrations" element={<Integrations />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </main>
            <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
            <PerformanceMonitor />
          </div>
        </ErrorBoundary>
      </Router>
    </DndProvider>
  );
}

export default App;
