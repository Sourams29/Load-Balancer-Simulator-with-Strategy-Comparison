/**
 * App.jsx — Root application component
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Controls from './components/Controls';
import Dashboard from './components/Dashboard';
import { RequestsBarChart, ConnectionsBarChart, LoadTimelineChart, ResponseTimeChart } from './components/Charts';
import { api } from './services/api';

const POLL_INTERVAL = 800; // ms

export default function App() {
  const [isRunning, setIsRunning] = useState(false);
  const [servers, setServers] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const pollRef = useRef(null);

  // Poll metrics when running
  const fetchMetrics = useCallback(async () => {
    try {
      const data = await api.getMetrics();
      setServers(data.servers || []);
      setMetrics(data);
      setError(null);
    } catch (err) {
      setError('Cannot reach backend. Make sure the backend is running on port 4000.');
    }
  }, []);

  useEffect(() => {
    if (isRunning) {
      fetchMetrics();
      pollRef.current = setInterval(fetchMetrics, POLL_INTERVAL);
    } else {
      clearInterval(pollRef.current);
    }
    return () => clearInterval(pollRef.current);
  }, [isRunning, fetchMetrics]);

  // Initial status check
  useEffect(() => {
    api.getStatus()
      .then((data) => {
        if (data.isRunning) {
          setIsRunning(true);
          setServers(data.servers || []);
        }
      })
      .catch(() => {});
  }, []);

  const handleStart = async (config) => {
    setLoading(true);
    setError(null);
    try {
      await api.startSimulation(config);
      setIsRunning(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async () => {
    try {
      await api.stopSimulation();
    } catch (_) {}
    setIsRunning(false);
    // Keep last snapshot visible
  };

  const tabs = [
    { id: 'dashboard', label: '◈ Dashboard' },
    { id: 'charts', label: '▦ Charts' },
  ];

  return (
    <div className="min-h-screen bg-bg scan-line">
      {/* Header */}
      <header className="border-b border-border bg-surface/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center glow-accent" style={{ backgroundColor: 'rgba(0,212,255,0.15)', border: '1px solid rgba(0,212,255,0.3)' }}>
              <span className="text-accent text-sm">⚡</span>
            </div>
            <div>
              <h1 className="font-mono font-bold text-white text-sm tracking-widest">
                LOAD BALANCER SIMULATOR
              </h1>
              <p className="text-xs text-muted font-mono">Round Robin · Least Connections</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isRunning && (
              <span className="flex items-center gap-1.5 text-xs font-mono text-green-400 bg-green-400/10 px-3 py-1 rounded-full border border-green-400/20">
                <span className="pulse-dot w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                LIVE
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Error Banner */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 font-mono text-sm flex items-start gap-2">
            <span>⚠</span>
            <span>{error}</span>
          </div>
        )}

        {/* Controls */}
        <Controls
          isRunning={isRunning}
          onStart={handleStart}
          onStop={handleStop}
          disabled={loading}
        />

        {/* Tabs */}
        <div className="flex gap-1 border-b border-border">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs font-mono font-bold transition-colors ${
                activeTab === tab.id
                  ? 'text-accent border-b-2 border-accent -mb-px'
                  : 'text-muted hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === 'dashboard' && (
          <Dashboard servers={servers} metrics={metrics} isRunning={isRunning} />
        )}

        {activeTab === 'charts' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <RequestsBarChart servers={servers} />
            <ConnectionsBarChart servers={servers} />
            <LoadTimelineChart servers={servers} />
            <ResponseTimeChart servers={servers} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-xs font-mono text-muted border-t border-border mt-12">
        Load Balancer Simulator · Built with React + Node.js
      </footer>
    </div>
  );
}
