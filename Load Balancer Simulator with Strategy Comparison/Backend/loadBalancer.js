/**
 * Load Balancer Core
 * Orchestrates request routing using selected algorithm
 */
const serverPool = require('./serverPool');
const { roundRobin, resetRoundRobin } = require('./algorithms/roundRobin');
const { leastConnections } = require('./algorithms/leastConnections');

class LoadBalancer {
  constructor() {
    this.algorithm = 'round-robin'; // default
    this.simulationInterval = null;
    this.snapshotInterval = null;
    this.requestRate = 2; // requests per second
    this.isRunning = false;
    this.totalRequestsDispatched = 0;
    this.requestLog = []; // recent request log
  }

  /** Set the active algorithm */
  setAlgorithm(algo) {
    this.algorithm = algo;
    if (algo === 'round-robin') resetRoundRobin();
  }

  /** Select server based on current algorithm */
  selectServer() {
    const servers = serverPool.getAll();
    switch (this.algorithm) {
      case 'least-connections':
        return leastConnections(servers);
      case 'round-robin':
      default:
        return roundRobin(servers);
    }
  }

  /**
   * Simulate processing a single request
   */
  dispatchRequest() {
    const server = this.selectServer();
    if (!server) {
      console.warn('[LB] No healthy servers available');
      return;
    }

    const accepted = server.addConnection();
    const responseTime = this.simulateResponseTime(server);
    this.totalRequestsDispatched++;

    // Log entry
    this.requestLog.push({
      timestamp: Date.now(),
      serverId: server.id,
      algorithm: this.algorithm,
      accepted,
      responseTime,
    });
    if (this.requestLog.length > 100) this.requestLog.shift();

    // Release connection after simulated response time
    setTimeout(() => {
      server.releaseConnection(responseTime);
    }, responseTime);
  }

  /**
   * Simulate response time based on server load
   * Overloaded servers respond slower
   */
  simulateResponseTime(server) {
    const base = 100 + Math.random() * 200; // 100-300ms base
    const loadFactor = 1 + (server.utilization / 100) * 3; // up to 4x slower under load
    return Math.round(base * loadFactor);
  }

  /** Start the simulation */
  start(requestRate, algorithm, serverCount, maxCapacity) {
    if (this.isRunning) this.stop();

    this.requestRate = requestRate || 2;
    this.setAlgorithm(algorithm || 'round-robin');
    this.totalRequestsDispatched = 0;
    this.requestLog = [];

    serverPool.initialize(serverCount || 4, maxCapacity || 10);

    const intervalMs = Math.max(1, Math.round(1000 / this.requestRate));

    this.simulationInterval = setInterval(() => {
      this.dispatchRequest();
    }, intervalMs);

    // Snapshot server history every second
    this.snapshotInterval = setInterval(() => {
      serverPool.snapshotAll();
    }, 1000);

    this.isRunning = true;
    console.log(`[LB] Simulation started | Algorithm: ${this.algorithm} | Rate: ${this.requestRate} req/s`);
  }

  /** Stop the simulation */
  stop() {
    if (this.simulationInterval) clearInterval(this.simulationInterval);
    if (this.snapshotInterval) clearInterval(this.snapshotInterval);
    this.simulationInterval = null;
    this.snapshotInterval = null;
    this.isRunning = false;
    console.log('[LB] Simulation stopped');
    this.requestLog = [];
  }

  /** Get current status */
  getStatus() {
    return {
      isRunning: this.isRunning,
      algorithm: this.algorithm,
      requestRate: this.requestRate,
      totalRequestsDispatched: this.totalRequestsDispatched,
      servers: serverPool.getAll().map((s) => s.toJSON()),
    };
  }

  /** Get detailed metrics */
  getMetrics() {
    return {
      algorithm: this.algorithm,
      isRunning: this.isRunning,
      totalRequestsDispatched: this.totalRequestsDispatched,
      servers: serverPool.getAll().map((s) => s.toJSON()),
      aggregate: serverPool.getMetrics(),
      recentRequests: this.requestLog.slice(-20),
    };
  }
}

module.exports = new LoadBalancer(); // singleton
