/**
 * loadShapes.js
 * Loads and parses GTFS static shapes.txt data into GeoJSON LineStrings
 */

const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const config = require('./config');

// Cache for route shapes
let shapesCache = {
  routes: [],
  shapeMap: {},
  routeMap: {},
  timestamp: 0,
};

/**
 * Load and parse shapes.txt file
 * Returns shapes grouped by shape_id as GeoJSON LineStrings
 */
function loadShapesData() {
  try {
    const shapesPath = config.SHAPES_FILE_PATH;
    
    // Check if file exists
    if (!fs.existsSync(shapesPath)) {
      console.warn(`⚠ Shapes file not found at ${shapesPath}`);
      console.warn('To add GTFS data, download shapes.txt from https://www.kingcounty.gov/depts/transportation/metro/GTFS.page');
      return {
        routes: [],
        shapeMap: {},
      };
    }

    const fileContent = fs.readFileSync(shapesPath, 'utf-8');
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
    });

    // Group shapes by shape_id
    const shapeMap = {};
    records.forEach((record) => {
      const shapeId = record.shape_id;
      if (!shapeMap[shapeId]) {
        shapeMap[shapeId] = [];
      }
      shapeMap[shapeId].push({
        lat: parseFloat(record.shape_pt_lat),
        lon: parseFloat(record.shape_pt_lon),
        sequence: parseInt(record.shape_pt_sequence),
      });
    });

    // Sort points by sequence and convert to GeoJSON
    Object.keys(shapeMap).forEach((shapeId) => {
      shapeMap[shapeId].sort((a, b) => a.sequence - b.sequence);
    });

    console.log(`✓ Loaded ${Object.keys(shapeMap).length} route shapes`);
    return shapeMap;
  } catch (error) {
    console.error('Error loading shapes.txt:', error.message);
    return {};
  }
}

/**
 * Load and parse routes.txt file to link routes to shapes
 */
function loadRoutesData(shapeMap) {
  try {
    const routesPath = config.ROUTES_FILE_PATH;
    
    if (!fs.existsSync(routesPath)) {
      console.warn(`⚠ Routes file not found at ${routesPath}`);
      return {};
    }

    const fileContent = fs.readFileSync(routesPath, 'utf-8');
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
    });

    const routeMap = {};
    records.forEach((record) => {
      const routeId = record.route_id;
      const shapeId = record.shape_id;
      
      if (shapeId && shapeMap[shapeId]) {
        routeMap[routeId] = {
          route_id: routeId,
          route_short_name: record.route_short_name || routeId,
          route_long_name: record.route_long_name || '',
          route_color: record.route_color ? `#${record.route_color}` : getColorForRoute(routeId),
          shape_id: shapeId,
        };
      }
    });

    console.log(`✓ Loaded ${Object.keys(routeMap).length} routes with shape data`);
    return routeMap;
  } catch (error) {
    console.error('Error loading routes.txt:', error.message);
    return {};
  }
}

/**
 * Generate a consistent color for a route based on its ID hash
 */
function getColorForRoute(routeId) {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
    '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B88B', '#A9DFBF',
  ];
  const hash = routeId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
}

/**
 * Build GeoJSON features from shapes and routes
 */
function buildGeoJSON(shapeMap, routeMap) {
  const features = [];

  Object.keys(routeMap).forEach((routeId) => {
    const route = routeMap[routeId];
    const shapeId = route.shape_id;
    const coordinates = shapeMap[shapeId];

    if (coordinates && coordinates.length > 0) {
      features.push({
        type: 'Feature',
        properties: {
          route_id: route.route_id,
          route_short_name: route.route_short_name,
          route_long_name: route.route_long_name,
          route_color: route.route_color,
          shape_id: shapeId,
        },
        geometry: {
          type: 'LineString',
          coordinates: coordinates.map((p) => [p.lon, p.lat]),
        },
      });
    }
  });

  return {
    type: 'FeatureCollection',
    features,
  };
}

/**
 * Initialize shapes data
 */
function initializeShapes() {
  const shapeMap = loadShapesData();
  const routeMap = loadRoutesData(shapeMap);
  
  shapesCache = {
    routes: buildGeoJSON(shapeMap, routeMap).features,
    shapeMap,
    routeMap,
    timestamp: Date.now(),
  };

  return shapesCache.routes;
}

/**
 * Get all routes with their shapes as GeoJSON
 */
function getRoutes() {
  if (shapesCache.routes.length === 0) {
    initializeShapes();
  }
  return shapesCache.routes;
}

module.exports = {
  getRoutes,
  initializeShapes,
};
