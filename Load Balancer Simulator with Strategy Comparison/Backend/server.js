/**
 * Load Balancer Simulator — Express Server
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const simulateRoutes = require('./routes/simulate');

const app = express();
const PORT = process.env.PORT || 4000;

// ✅ SIMPLE & RELIABLE CORS (FIXED)
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST'],
}));

// ✅ Middleware
app.use(express.json());

// ✅ Routes
app.use('/api', simulateRoutes);

// ✅ Health check route
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Load Balancer Simulator API is running'
  });
});

// ✅ 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ✅ Global error handler
app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  res.status(500).json({
    error: "Internal Server Error"
  });
});

// ✅ Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

module.exports = app;