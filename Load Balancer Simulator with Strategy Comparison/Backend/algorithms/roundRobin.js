/**
 * Round Robin Load Balancing Algorithm
 * Distributes requests evenly in a circular order
 */
let currentIndex = 0;

/**
 * Select the next server using round-robin
 * @param {Server[]} servers - Array of server instances
 * @returns {Server|null} - Selected server or null if none available
 */
function roundRobin(servers) {
  const healthyServers = servers.filter((s) => s.isHealthy);
  if (healthyServers.length === 0) return null;

  // Cycle through healthy servers
  const server = healthyServers[currentIndex % healthyServers.length];
  currentIndex = (currentIndex + 1) % healthyServers.length;
  return server;
}

function resetRoundRobin() {
  currentIndex = 0;
}

module.exports = { roundRobin, resetRoundRobin };
