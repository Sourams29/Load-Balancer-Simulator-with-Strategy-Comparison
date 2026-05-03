/**
 * Dashboard Component
 * Main view showing all server cards and aggregate metrics
 */
import React from 'react';
import ServerCard from './ServerCard';

function MetricPill({ label, value, color = '#00d4ff' }) {
  return (
    <div className="bg-bg border border-border rounded-lg px-4 py-3 flex flex-col gap-1">
      <span className="text-xs font-mono text-muted uppercase tracking-wider">{label}</span>
      <span className="font-mono font-bold text-lg" style={{ color }}>{value}</span>
    </div>
  );
}

export default function Dashboard({ servers, metrics, isRunning }) {
  const { aggregate = {}, fairnessScore = 0, algorithm = '—' } = metrics || {};

  const overloadedCount = servers.filter((s) => s.isOverloaded).length;

  return (
    <div>
      {/* Aggregate metrics row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <MetricPill label="Algorithm" value={algorithm === 'round-robin' ? 'RR' : algorithm === 'least-connections' ? 'LC' : '—'} color="#00d4ff" />
        <MetricPill label="Total Requests" value={aggregate.totalRequests ?? 0} color="#00ff88" />
        <MetricPill label="Active Conn." value={aggregate.totalConnections ?? 0} color="#00d4ff" />
        <MetricPill label="Queued" value={aggregate.totalQueued ?? 0} color={aggregate.totalQueued > 0 ? '#ffcc00' : '#4a5568'} />
        <MetricPill label="Overloaded" value={overloadedCount} color={overloadedCount > 0 ? '#ff4455' : '#4a5568'} />
        <MetricPill label="Fairness" value={`${fairnessScore}%`} color={fairnessScore >= 80 ? '#00ff88' : fairnessScore >= 50 ? '#ffcc00' : '#ff4455'} />
      </div>

      {/* Server cards */}
      {servers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted font-mono text-sm">
          <div className="text-4xl mb-4 opacity-30">⚡</div>
          <p>No servers running.</p>
          <p className="text-xs mt-1 opacity-60">Configure and start the simulation above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {servers.map((server) => (
            <ServerCard key={server.id} server={server} />
          ))}
        </div>
      )}
    </div>
  );
}
