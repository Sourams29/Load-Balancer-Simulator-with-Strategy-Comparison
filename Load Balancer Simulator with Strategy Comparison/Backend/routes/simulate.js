/**
 * Simulation Routes
 * REST API endpoints for controlling the load balancer simulator
 */
const express = require('express');
const router = express.Router();
const loadBalancer = require('../loadBalancer');
const { fairnessScore, overloadSummary } = require('../utils/metrics');

/**
 * POST /api/start-simulation
 * Body: { requestRate, algorithm, serverCount, maxCapacity }
 */
router.post('/start-simulation', (req, res) => {
  try {
    const { requestRate = 2, algorithm = 'round-robin', serverCount = 4, maxCapacity = 10 } = req.body;

    if (!['round-robin', 'least-connections'].includes(algorithm)) {
      return res.status(400).json({ error: 'Invalid algorithm. Use round-robin or least-connections.' });
    }
    if (requestRate < 1 || requestRate > 20) {
      return res.status(400).json({ error: 'requestRate must be between 1 and 20.' });
    }
    if (serverCount < 2 || serverCount > 8) {
      return res.status(400).json({ error: 'serverCount must be between 2 and 8.' });
    }

    loadBalancer.start(requestRate, algorithm, serverCount, maxCapacity);
    res.json({ success: true, message: 'Simulation started', config: { requestRate, algorithm, serverCount, maxCapacity } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/stop-simulation
 */
router.post('/stop-simulation', (req, res) => {
  try {
    loadBalancer.stop();
    res.json({ success: true, message: 'Simulation stopped' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/status
 * Returns current simulation state and server statuses
 */
router.get('/status', (req, res) => {
  try {
    const status = loadBalancer.getStatus();
    res.json(status);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/metrics
 * Returns detailed metrics including fairness score and overload summary
 */
router.get('/metrics', (req, res) => {
  try {
    const metrics = loadBalancer.getMetrics();
    const servers = metrics.servers;
    res.json({
      ...metrics,
      fairnessScore: fairnessScore(servers),
      overloadSummary: overloadSummary(servers),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
