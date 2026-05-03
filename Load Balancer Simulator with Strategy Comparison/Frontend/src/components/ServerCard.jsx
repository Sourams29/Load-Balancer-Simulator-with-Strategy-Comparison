/**
 * ServerCard Component
 * Displays a single simulated server's live stats
 */
import React from 'react';

export default function ServerCard({ server }) {
  const { name, currentConnections, maxCapacity, totalRequestsHandled, avgResponseTime,
    utilization, isOverloaded, isHealthy, queueLength, overloadCount } = server;

  // Color based on utilization
  const barColor = isOverloaded
    ? '#ff4455'
    : utilization >= 70
    ? '#ffcc00'
    : '#00ff88';

  const statusLabel = isOverloaded ? 'OVERLOADED' : utilization >= 70 ? 'HIGH LOAD' : 'HEALTHY';
  const statusColor = isOverloaded ? 'text-red-400' : utilization >= 70 ? 'text-yellow-400' : 'text-green-400';
  const borderColor = isOverloaded ? 'border-red-500/50 glow-red' : utilization >= 70 ? 'border-yellow-500/30' : 'border-accent/20';

  return (
    <div
      className={`server-card rounded-xl border bg-surface p-4 relative overflow-hidden ${borderColor}`}
      style={{ borderWidth: '1px' }}
    >
      {/* Scan line overlay */}
      <div className="absolute inset-0 scan-line pointer-events-none opacity-30" />

      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            className="pulse-dot w-2 h-2 rounded-full"
            style={{ backgroundColor: barColor }}
          />
          <span className="font-mono text-sm font-bold text-white">{name}</span>
        </div>
        <span className={`text-xs font-mono font-bold ${statusColor}`}>{statusLabel}</span>
      </div>

      {/* Utilization bar */}
      <div className="mb-3">
        <div className="flex justify-between text-xs text-muted mb-1 font-mono">
          <span>LOAD</span>
          <span>{utilization}%</span>
        </div>
        <div className="h-2 bg-border rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(utilization, 100)}%`, backgroundColor: barColor }}
          />
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2 mt-3">
        <Stat label="ACTIVE" value={currentConnections} unit={`/ ${maxCapacity}`} color="accent" />
        <Stat label="HANDLED" value={totalRequestsHandled} color="green" />
        <Stat label="AVG RESP" value={avgResponseTime} unit="ms" color="yellow" />
        <Stat label="QUEUED" value={queueLength} color={queueLength > 0 ? 'red' : 'muted'} />
      </div>

      {/* Overload count badge */}
      {overloadCount > 0 && (
        <div className="mt-2 text-xs font-mono text-red-400 flex items-center gap-1">
          <span>⚠</span>
          <span>{overloadCount} overload event{overloadCount !== 1 ? 's' : ''}</span>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, unit = '', color }) {
  const colorMap = {
    accent: '#00d4ff',
    green: '#00ff88',
    yellow: '#ffcc00',
    red: '#ff4455',
    muted: '#4a5568',
  };
  return (
    <div className="bg-bg rounded-lg p-2">
      <div className="text-xs text-muted font-mono mb-0.5">{label}</div>
      <div className="font-mono font-bold text-sm" style={{ color: colorMap[color] || '#e2e8f0' }}>
        {value}
        {unit && <span className="text-xs text-muted ml-1">{unit}</span>}
      </div>
    </div>
  );
}
