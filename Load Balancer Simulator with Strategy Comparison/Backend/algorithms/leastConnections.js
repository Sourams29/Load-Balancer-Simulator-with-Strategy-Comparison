/**
 * Least Connections Load Balancing Algorithm
 * Routes requests to the server with the fewest active connections
 */

/**
 * Select the server with the least active connections
 * @param {Server[]} servers - Array of server instances
 * @returns {Server|null} - Selected server or null if none available
 */
function leastConnections(servers) {
  const healthyServers = servers.filter((s) => s.isHealthy);
  if (healthyServers.length === 0) return null;

  // Find server with minimum current connections
  return healthyServers.reduce((min, server) =>
    server.currentConnections < min.currentConnections ? server : min
  );
}

module.exports = { leastConnections };
