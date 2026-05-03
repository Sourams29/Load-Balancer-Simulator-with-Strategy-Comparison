/**
 * Charts Component
 * Visualizes request distribution and load over time
 */
import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, Cell,
} from 'recharts';

const COLORS = ['#00d4ff', '#00ff88', '#ffcc00', '#ff4455', '#a78bfa', '#f97316', '#ec4899', '#14b8a6'];

const chartStyle = {
  backgroundColor: 'transparent',
  border: 'none',
};

const tooltipStyle = {
  backgroundColor: '#111827',
  border: '1px solid #1f2d40',
  borderRadius: '8px',
  color: '#e2e8f0',
  fontFamily: 'JetBrains Mono, monospace',
  fontSize: '12px',
};

function SectionTitle({ icon, title }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-accent">{icon}</span>
      <h3 className="font-mono text-xs font-bold text-white tracking-widest uppercase">{title}</h3>
    </div>
  );
}

/** Bar chart: total requests per server */
export function RequestsBarChart({ servers }) {
  const data = servers.map((s) => ({
    name: s.name,
    requests: s.totalRequestsHandled,
    connections: s.currentConnections,
    utilization: s.utilization,
  }));

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <SectionTitle icon="▦" title="Requests per Server" />
      {data.length === 0 || data.every((d) => d.requests === 0) ? (
        <EmptyState />
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} style={chartStyle} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2d40" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: '#4a5568', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#4a5568', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(0,212,255,0.05)' }} />
            <Bar dataKey="requests" name="Total Requests" radius={[4, 4, 0, 0]}>
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.utilization >= 100 ? '#ff4455' : entry.utilization >= 70 ? '#ffcc00' : COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

/** Bar chart: active connections per server */
export function ConnectionsBarChart({ servers }) {
  const data = servers.map((s) => ({
    name: s.name,
    active: s.currentConnections,
    capacity: s.maxCapacity,
    utilization: s.utilization,
  }));

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <SectionTitle icon="⇄" title="Active Connections" />
      {data.length === 0 ? (
        <EmptyState />
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} style={chartStyle} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2d40" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: '#4a5568', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#4a5568', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(0,212,255,0.05)' }} />
            <Bar dataKey="active" name="Active Connections" radius={[4, 4, 0, 0]}>
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.utilization >= 100 ? '#ff4455' : entry.utilization >= 70 ? '#ffcc00' : '#00d4ff'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

/** Line chart: load over time per server */
export function LoadTimelineChart({ servers }) {
  // Build unified timeline data from server history
  const maxLen = Math.max(...servers.map((s) => s.history?.length || 0), 1);
  const timelineData = Array.from({ length: maxLen }, (_, i) => {
    const point = { index: i };
    servers.forEach((s) => {
      point[s.name] = s.history?.[i]?.connections ?? 0;
    });
    return point;
  });

  const hasData = timelineData.some((d) =>
    servers.some((s) => d[s.name] > 0)
  );

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <SectionTitle icon="↗" title="Load Over Time" />
      {!hasData ? (
        <EmptyState />
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={timelineData} style={chartStyle}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2d40" vertical={false} />
            <XAxis dataKey="index" tick={{ fill: '#4a5568', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} label={{ value: 'time →', position: 'insideBottomRight', fill: '#4a5568', fontSize: 10 }} />
            <YAxis tick={{ fill: '#4a5568', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#4a5568' }} />
            {servers.map((s, i) => (
              <Line
                key={s.id}
                type="monotone"
                dataKey={s.name}
                stroke={COLORS[i % COLORS.length]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

/** Response time chart */
export function ResponseTimeChart({ servers }) {
  const data = servers.map((s) => ({
    name: s.name,
    avgMs: s.avgResponseTime,
  }));

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <SectionTitle icon="⏱" title="Avg Response Time (ms)" />
      {data.length === 0 || data.every((d) => d.avgMs === 0) ? (
        <EmptyState />
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} style={chartStyle} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2d40" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: '#4a5568', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#4a5568', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(0,212,255,0.05)' }} />
            <Bar dataKey="avgMs" name="Avg Response (ms)" radius={[4, 4, 0, 0]} fill="#a78bfa" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="h-[220px] flex items-center justify-center text-muted font-mono text-xs">
      — Start simulation to see data —
    </div>
  );
}
