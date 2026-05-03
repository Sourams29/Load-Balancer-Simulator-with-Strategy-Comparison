/**
 * Server Model
 * Represents a simulated backend server in the pool
 */
class Server {
  constructor(id, maxCapacity = 10) {
    this.id = id;
    this.name = `Server-${id}`;
    this.currentConnections = 0;
    this.maxCapacity = maxCapacity;
    this.totalRequestsHandled = 0;
    this.totalResponseTime = 0;
    this.isHealthy = true;
    this.requestQueue = [];
    this.history = []; // stores { timestamp, connections } for time-series chart
    this.overloadCount = 0;
  }

  /** Average response time in ms */
  get avgResponseTime() {
    if (this.totalRequestsHandled === 0) return 0;
    return Math.round(this.totalResponseTime / this.totalRequestsHandled);
  }

  /** Utilization percentage */
  get utilization() {
    return Math.round((this.currentConnections / this.maxCapacity) * 100);
  }

  /** Whether server is overloaded */
  get isOverloaded() {
    return this.currentConnections >= this.maxCapacity;
  }

  /** Accept a new connection */
  addConnection() {
    if (this.isOverloaded) {
      this.requestQueue.push(Date.now());
      this.overloadCount++;
      return false; // queued
    }
    this.currentConnections++;
    this.totalRequestsHandled++;
    return true; // accepted
  }

  /** Release a connection after simulated processing */
  releaseConnection(responseTime) {
    if (this.currentConnections > 0) {
      this.currentConnections--;
    }
    this.totalResponseTime += responseTime;

    // Process queued request if any
    if (this.requestQueue.length > 0 && !this.isOverloaded) {
      this.requestQueue.shift();
      this.currentConnections++;
      this.totalRequestsHandled++;
    }
  }

  /** Snapshot current state for history */
  snapshotHistory() {
    this.history.push({
      timestamp: Date.now(),
      connections: this.currentConnections,
      utilization: this.utilization,
    });
    // Keep only last 30 snapshots
    if (this.history.length > 30) this.history.shift();
  }

  /** Serialize to plain object */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      currentConnections: this.currentConnections,
      maxCapacity: this.maxCapacity,
      totalRequestsHandled: this.totalRequestsHandled,
      avgResponseTime: this.avgResponseTime,
      utilization: this.utilization,
      isOverloaded: this.isOverloaded,
      isHealthy: this.isHealthy,
      queueLength: this.requestQueue.length,
      overloadCount: this.overloadCount,
      history: this.history,
    };
  }

  /** Reset all stats */
  reset() {
    this.currentConnections = 0;
    this.totalRequestsHandled = 0;
    this.totalResponseTime = 0;
    this.requestQueue = [];
    this.history = [];
    this.overloadCount = 0;
    this.isHealthy = true;
  }
}

module.exports = Server;
