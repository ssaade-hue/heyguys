/**
 * server.js
 * Express backend for King County Metro Bus Tracker
 * Serves GTFS-Realtime vehicle positions and static route shapes
 */

const express = require('express');
const path = require('path');
const config = require('./config');
const { fetchVehiclePositions } = require('./fetchRealtime');
const { getRoutes, initializeShapes } = require('./loadShapes');

const app = express();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

// Initialize shapes data on startup
console.log('Initializing GTFS shapes data...');
initializeShapes();

/**
 * GET /api/vehicles
 * Returns array of current vehicle positions with caching
 */
app.get('/api/vehicles', async (req, res) => {
  try {
    const vehicles = await fetchVehiclePositions();
    res.json({
      success: true,
      count: vehicles.length,
      timestamp: Date.now(),
      data: vehicles,
    });
  } catch (error) {
    console.error('Error in /api/vehicles:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
      data: [],
    });
  }
});

/**
 * GET /api/routes
 * Returns array of routes with their GeoJSON geometries
 */
app.get('/api/routes', (req, res) => {
  try {
    const routes = getRoutes();
    res.json({
      success: true,
      count: routes.length,
      timestamp: Date.now(),
      data: routes,
    });
  } catch (error) {
    console.error('Error in /api/routes:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
      data: [],
    });
  }
});

/**
 * GET /health
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

/**
 * Fallback to index.html for SPA routing
 */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'index.html'));
});

/**
 * Start server
 */
const PORT = config.PORT;
app.listen(PORT, () => {
  console.log(`\n╔════════════════════════════════════════════╗`);
  console.log(`║  King County Metro Bus Tracker Server      ║`);
  console.log(`║  http://localhost:${PORT}                         ║`);
  console.log(`║  API Key Status: ${config.SOUND_TRANSIT_API_KEY ? '✓ Set' : '✗ Missing'}                      ║`);
  console.log(`║  Environment: ${config.NODE_ENV}                             ║`);
  console.log(`╚════════════════════════════════════════════╝\n`);
  
  if (!config.SOUND_TRANSIT_API_KEY) {
    console.warn('⚠ WARNING: SOUND_TRANSIT_API_KEY is not set!');
    console.warn('Set it in your .env file or environment variables.');
    console.warn('Get your API key at: https://www.soundtransit.org/contact-us\n');
  }
});

module.exports = app;
