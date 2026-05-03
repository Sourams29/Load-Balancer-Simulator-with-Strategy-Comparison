/**
 * Controls Component
 * Simulation configuration panel
 */
import React, { useState } from 'react';

export default function Controls({ isRunning, onStart, onStop, disabled }) {
  const [config, setConfig] = useState({
    algorithm: 'round-robin',
    requestRate: 3,
    serverCount: 4,
    maxCapacity: 10,
  });

  const handleChange = (key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="flex items-center gap-2 mb-5">
        <span className="text-accent text-lg">⚙</span>
        <h2 className="font-mono text-sm font-bold text-white tracking-widest uppercase">
          Simulation Controls
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {/* Algorithm */}
        <div>
          <label className="block text-xs font-mono text-muted mb-2 uppercase tracking-wider">
            Algorithm
          </label>
          <select
            value={config.algorithm}
            onChange={(e) => handleChange('algorithm', e.target.value)}
            disabled={isRunning}
            className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-accent disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="round-robin">Round Robin</option>
            <option value="least-connections">Least Connections</option>
          </select>
        </div>

        {/* Request Rate */}
        <div>
          <label className="block text-xs font-mono text-muted mb-2 uppercase tracking-wider">
            Request Rate: <span className="text-accent">{config.requestRate}/s</span>
          </label>
          <input
            type="range"
            min="1"
            max="20"
            step="1"
            value={config.requestRate}
            onChange={(e) => handleChange('requestRate', Number(e.target.value))}
            disabled={isRunning}
            className="w-full accent-[#00d4ff] disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <div className="flex justify-between text-xs text-muted font-mono mt-1">
            <span>1/s</span><span>20/s</span>
          </div>
        </div>

        {/* Server Count */}
        <div>
          <label className="block text-xs font-mono text-muted mb-2 uppercase tracking-wider">
            Servers: <span className="text-accent">{config.serverCount}</span>
          </label>
          <input
            type="range"
            min="2"
            max="8"
            step="1"
            value={config.serverCount}
            onChange={(e) => handleChange('serverCount', Number(e.target.value))}
            disabled={isRunning}
            className="w-full accent-[#00d4ff] disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <div className="flex justify-between text-xs text-muted font-mono mt-1">
            <span>2</span><span>8</span>
          </div>
        </div>

        {/* Max Capacity */}
        <div>
          <label className="block text-xs font-mono text-muted mb-2 uppercase tracking-wider">
            Capacity: <span className="text-accent">{config.maxCapacity}</span>
          </label>
          <input
            type="range"
            min="5"
            max="30"
            step="5"
            value={config.maxCapacity}
            onChange={(e) => handleChange('maxCapacity', Number(e.target.value))}
            disabled={isRunning}
            className="w-full accent-[#00d4ff] disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <div className="flex justify-between text-xs text-muted font-mono mt-1">
            <span>5</span><span>30</span>
          </div>
        </div>
      </div>

      {/* Start/Stop buttons */}
      <div className="flex gap-3">
        {!isRunning ? (
          <button
            onClick={() => onStart(config)}
            disabled={disabled}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-mono text-sm font-bold text-black transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed glow-green"
            style={{ backgroundColor: '#00ff88' }}
          >
            <span>▶</span> START SIMULATION
          </button>
        ) : (
          <button
            onClick={onStop}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-mono text-sm font-bold text-white transition-all duration-200 glow-red"
            style={{ backgroundColor: '#ff4455' }}
          >
            <span>■</span> STOP SIMULATION
          </button>
        )}

        {isRunning && (
          <div className="flex items-center gap-2 text-sm font-mono text-green-400">
            <span className="pulse-dot w-2 h-2 rounded-full bg-green-400 inline-block" />
            RUNNING — {config.algorithm.toUpperCase().replace('-', ' ')} @ {config.requestRate} req/s
          </div>
        )}
      </div>
    </div>
  );
}
