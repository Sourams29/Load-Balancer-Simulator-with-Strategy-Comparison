/**
 * Server Pool
 * Manages the collection of simulated backend servers
 */
const Server = require('./models/Server');

class ServerPool {
  constructor() {
    this.servers = [];
  }

  /**
   * Initialize the pool with N servers
   * @param {number} count - Number of servers
   * @param {number} maxCapacity - Max connections per server
   */
  initialize(count = 4, maxCapacity = 10) {
    this.servers = [];
    for (let i = 1; i <= count; i++) {
      this.servers.push(new Server(i, maxCapacity));
    }
  }

  /** Get all servers */
  getAll() {
    return this.servers;
  }

  /** Get server by ID */
  getById(id) {
    return this.servers.find((s) => s.id === id);
  }

  /** Reset all server stats */
  resetAll() {
    this.servers.forEach((s) => s.reset());
  }

  /** Snapshot history for all servers */
  snapshotAll() {
    this.servers.forEach((s) => s.snapshotHistory());
  }

  /** Get aggregate metrics */
  getMetrics() {
    const total = this.servers.reduce(
      (acc, s) => {
        acc.totalRequests += s.totalRequestsHandled;
        acc.totalConnections += s.currentConnections;
        acc.totalQueued += s.requestQueue.length;
        acc.totalOverloadEvents += s.overloadCount;
        return acc;
      },
      { totalRequests: 0, totalConnections: 0, totalQueued: 0, totalOverloadEvents: 0 }
    );

    const avgUtilization =
      this.servers.length > 0
        ? Math.round(this.servers.reduce((sum, s) => sum + s.utilization, 0) / this.servers.length)
        : 0;

    // Distribution fairness: std deviation of total requests
    const mean = total.totalRequests / (this.servers.length || 1);
    const variance =
      this.servers.reduce((sum, s) => sum + Math.pow(s.totalRequestsHandled - mean, 2), 0) /
      (this.servers.length || 1);
    const stdDev = Math.round(Math.sqrt(variance));

    return { ...total, avgUtilization, fairnessStdDev: stdDev };
  }
}

module.exports = new ServerPool(); // singleton
