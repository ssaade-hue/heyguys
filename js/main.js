/**
 * main.js
 * King County Metro Bus Tracker
 * Live bus locations with Leaflet map
 */

// Global state
const state = {
  map: null,
  busMarkers: new Map(),
  vehicles: [],
  lastUpdate: null,
  refreshInterval: null,
  refreshIntervalMs: 12000, // 12 seconds
};

/**
 * Initialize Leaflet map with OpenStreetMap tiles
 */
function initializeMap() {
  // Create map centered on Seattle
  state.map = L.map('map').setView([47.6062, -122.3321], 12);

  // Add OpenStreetMap tiles
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(state.map);

  console.log('✓ Map initialized');
  return state.map;
}

/**
 * Fetch vehicle positions from backend
 */
async function updateVehicles() {
  try {
    const response = await fetch('/api/vehicles');
    const result = await response.json();

    if (!result.success || !result.data) {
      console.warn('⚠ Failed to fetch vehicles');
      return;
    }

    state.vehicles = result.data;
    state.lastUpdate = new Date(result.timestamp);

    console.log(`✓ Updated ${state.vehicles.length} vehicles`);

    // Update markers on map
    updateBusMarkers();

    // Update UI
    updateStatusPanel();
  } catch (error) {
    console.error('Error fetching vehicles:', error);
  }
}

/**
 * Update or create bus markers on the map
 */
function updateBusMarkers() {
  const vehicleIds = new Set(state.vehicles.map((v) => v.id));
  const markerIds = new Set(state.busMarkers.keys());

  // Remove markers for vehicles no longer in feed
  markerIds.forEach((id) => {
    if (!vehicleIds.has(id)) {
      const marker = state.busMarkers.get(id);
      state.map.removeLayer(marker);
      state.busMarkers.delete(id);
    }
  });

  // Update or create markers
  state.vehicles.forEach((vehicle) => {
    const { id, route, lat, lon, timestamp } = vehicle;

    if (state.busMarkers.has(id)) {
      // Update existing marker position
      const marker = state.busMarkers.get(id);
      marker.setLatLng([lat, lon]);
      updateMarkerPopup(marker, vehicle);
    } else {
      // Create new marker
      const marker = createBusMarker(vehicle);
      state.busMarkers.set(id, marker);
    }
  });
}

/**
 * Create a bus marker for a vehicle
 */
function createBusMarker(vehicle) {
  const { id, route, lat, lon, timestamp } = vehicle;

  const iconHtml = `
    <div class="bus-marker" title="Route ${route}">
      🚌
    </div>
  `;

  const icon = L.divIcon({
    html: iconHtml,
    className: 'bus-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });

  const marker = L.marker([lat, lon], {
    icon,
    title: `Bus ${id} on Route ${route}`,
  });

  updateMarkerPopup(marker, vehicle);
  marker.addTo(state.map);

  return marker;
}

/**
 * Update marker popup content
 */
function updateMarkerPopup(marker, vehicle) {
  const { id, route, lat, lon, timestamp } = vehicle;
  const updateTime = new Date(timestamp).toLocaleTimeString();

  const popupContent = `
    <h3>Bus ${id}</h3>
    <p><strong>Route:</strong> ${route}</p>
    <p><strong>Position:</strong> ${lat.toFixed(4)}, ${lon.toFixed(4)}</p>
    <p><strong>Updated:</strong> ${updateTime}</p>
  `;

  marker.setPopupContent(popupContent);
}

/**
 * Update status panel with current info
 */
function updateStatusPanel() {
  const busCountEl = document.getElementById('bus-count');
  const lastUpdateEl = document.getElementById('last-update');

  if (busCountEl) {
    busCountEl.textContent = state.vehicles.length;
  }

  if (lastUpdateEl && state.lastUpdate) {
    lastUpdateEl.textContent = state.lastUpdate.toLocaleTimeString();
  }
}

/**
 * Start auto-refresh of vehicle positions
 */
function startAutoRefresh() {
  if (state.refreshInterval) {
    clearInterval(state.refreshInterval);
  }

  state.refreshInterval = setInterval(() => {
    updateVehicles();
  }, state.refreshIntervalMs);

  console.log(`✓ Auto-refresh started (${state.refreshIntervalMs / 1000}s interval)`);
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
  const refreshBtn = document.getElementById('refresh-btn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', updateVehicles);
  }
}

/**
 * Initialize app
 */
function initializeApp() {
  console.log('🚌 Initializing King County Metro Bus Tracker...');

  // Initialize map
  initializeMap();

  // Set up event listeners
  setupEventListeners();

  // Load initial vehicles
  updateVehicles();

  // Start auto-refresh
  startAutoRefresh();

  console.log('✓ Application initialized');
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
