/**
 * Configuration for King County Metro Bus Tracker
 */

require('dotenv').config();

module.exports = {
  // API Configuration
  SOUND_TRANSIT_API_KEY: process.env.SOUND_TRANSIT_API_KEY || '',
  GTFS_REALTIME_URL: 'https://api.soundtransit.org/gtfs-realtime/vehicle-positions',
  
  // Server Configuration
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // Caching
  CACHE_DURATION_MS: 7000, // Cache vehicle positions for 7 seconds
  
  // Polling
  REFRESH_INTERVAL_MS: 12000, // Frontend polls every 12 seconds
  
  // Map Configuration
  MAP_CENTER_LAT: 47.6062,
  MAP_CENTER_LNG: -122.3321,
  MAP_ZOOM: 11,
  
  // GTFS Data
  SHAPES_FILE_PATH: process.env.SHAPES_FILE_PATH || './data/shapes.txt',
  ROUTES_FILE_PATH: process.env.ROUTES_FILE_PATH || './data/routes.txt',
};
