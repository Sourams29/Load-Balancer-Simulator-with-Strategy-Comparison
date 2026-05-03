/**
 * Metrics Utility
 * Helper functions for computing derived metrics
 */

/**
 * Compute distribution fairness score (0-100)
 * 100 = perfectly even, 0 = all on one server
 */
function fairnessScore(servers) {
  if (servers.length === 0) return 100;
  const totals = servers.map((s) => s.totalRequestsHandled);
  const sum = totals.reduce((a, b) => a + b, 0);
  if (sum === 0) return 100;

  const mean = sum / totals.length;
  const variance = totals.reduce((acc, t) => acc + Math.pow(t - mean, 2), 0) / totals.length;
  const stdDev = Math.sqrt(variance);
  const cv = stdDev / (mean || 1); // coefficient of variation

  // Score: lower CV = fairer
  return Math.max(0, Math.round((1 - Math.min(cv, 1)) * 100));
}

/**
 * Get overload incidents across all servers
 */
function overloadSummary(servers) {
  return servers.map((s) => ({
    id: s.id,
    name: s.name,
    overloadCount: s.overloadCount,
    isOverloaded: s.isOverloaded,
  }));
}

module.exports = { fairnessScore, overloadSummary };
