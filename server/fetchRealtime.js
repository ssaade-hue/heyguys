/**
 * fetchRealtime.js
 * Fetches and decodes GTFS-Realtime vehicle positions from Sound Transit API
 */

const axios = require('axios');
const transit = require('gtfs-realtime-bindings');
const config = require('./config');

// Cache for vehicle positions
let vehicleCache = {
  data: [],
  timestamp: 0,
};

/**
 * Fetch and decode vehicle positions from GTFS-Realtime API
 * @returns {Promise<Array>} Array of vehicle objects with id, route, lat, lon, timestamp
 */
async function fetchVehiclePositions() {
  try {
    // Return cached data if still fresh
    const now = Date.now();
    if (vehicleCache.timestamp && now - vehicleCache.timestamp < config.CACHE_DURATION_MS) {
      return vehicleCache.data;
    }

    // Fetch protobuf data
    const response = await axios.get(config.GTFS_REALTIME_URL, {
      params: { key: config.SOUND_TRANSIT_API_KEY },
      responseType: 'arraybuffer',
      timeout: 10000,
    });

    // Decode protobuf
    const feed = transit.FeedMessage.decode(response.data);
    const vehicles = [];

    // Extract vehicle position entities
    feed.entity.forEach((entity) => {
      if (entity.vehicle && entity.vehicle.position) {
        const position = entity.vehicle.position;
        const trip = entity.vehicle.trip;
        
        vehicles.push({
          id: entity.id || entity.vehicle.vehicle.id || 'unknown',
          route: trip && trip.route_id ? trip.route_id : 'N/A',
          lat: position.latitude,
          lon: position.longitude,
          bearing: position.bearing || null,
          timestamp: entity.vehicle.timestamp ? parseInt(entity.vehicle.timestamp) * 1000 : now,
        });
      }
    });

    // Update cache
    vehicleCache = {
      data: vehicles,
      timestamp: now,
    };

    console.log(`✓ Fetched ${vehicles.length} vehicle positions at ${new Date().toISOString()}`);
    return vehicles;
  } catch (error) {
    console.error('Error fetching vehicle positions:', error.message);
    // Return cached data even if stale, or empty array
    return vehicleCache.data || [];
  }
}

/**
 * Get cached vehicle positions without fetching
 * @returns {Array} Cached vehicle positions
 */
function getCachedVehicles() {
  return vehicleCache.data || [];
}

module.exports = {
  fetchVehiclePositions,
  getCachedVehicles,
};
