# 👨‍💻 King County Metro Bus Tracker - Developer's Guide

## Code Architecture

### Frontend State Management (`js/main.js`)

```javascript
const state = {
  map,                        // Leaflet map instance
  routeLayers: Map(),         // route_id → L.polyline()
  busMarkers: Map(),          // vehicle_id → L.marker()
  routes: [],                 // All GeoJSON route features
  vehicles: [],               // Current vehicle positions
  refreshInterval,            // setInterval ID
};
```

### Main Application Flow

```
1. initializeApp()
   ├─ initializeMap()         → Create Leaflet map
   ├─ loadRoutes()            → Fetch & draw route polylines
   ├─ updateVehicles()        → Fetch & update bus markers
   ├─ startAutoRefresh()      → Set 12s polling interval
   └─ setupEventListeners()   → Bind UI controls

2. Every 12 seconds:
   └─ updateVehicles()
      ├─ Fetch /api/vehicles
      ├─ updateBusMarkers()
      │  ├─ Remove old vehicles
      │  ├─ Update existing markers
      │  └─ Create new markers
      └─ Update UI counts
```

---

## Backend Architecture

### Express Server Layers

```
index.html (browser)
    ↓ HTTP Request
Express App
├─ Middleware (express.static, express.json)
├─ GET /api/vehicles
│   └─ fetchVehiclePositions()
│       ├─ Check 7s cache
│       ├─ If fresh: return cached
│       └─ If stale:
│           ├─ Fetch protobuf from Sound Transit
│           ├─ Decode with gtfs-realtime-bindings
│           ├─ Cache result
│           └─ Return JSON
│
├─ GET /api/routes
│   └─ getRoutes()
│       └─ If not cached:
│           ├─ loadShapesData() → Parse shapes.txt
│           ├─ loadRoutesData() → Parse routes.txt
│           ├─ buildGeoJSON() → Create features
│           └─ Cache in memory
│
├─ GET /health
│   └─ Return uptime
│
└─ Fallback: Serve index.html
```

---

## File-by-File Code Overview

### `index.html`
```html
<!-- Minimal HTML -->
<div id="map"></div>        ← Container for Leaflet
<div id="status-panel">     ← UI controls
  <!-- Status items -->
  <!-- Toggle buttons -->
</div>

<!-- Scripts from CDN -->
<script src="leaflet.js"></script>
<script src="main.js"></script>
```

**Key Points:**
- Uses Leaflet CDN (no build step needed)
- Full-screen map container
- Status panel with controls
- Loads main.js which runs immediately

### `js/main.js`
```javascript
// STATE MANAGEMENT (20 lines)
const state = { map, routeLayers, busMarkers, ... }
const config = { mapCenter, mapZoom, ... }

// INITIALIZATION (50 lines)
initializeApp()
initializeMap()

// ROUTE LOADING (80 lines)
loadRoutes()
drawRoute(route)

// VEHICLE UPDATES (120 lines)
updateVehicles()
updateBusMarkers()
createBusMarker(vehicle)
updateMarkerPopup(marker, vehicle)

// AUTO-REFRESH (30 lines)
startAutoRefresh()
stopAutoRefresh()

// UI UPDATES (30 lines)
updateBusCount()
updateRouteCount()
updateLastUpdate()

// EVENT LISTENERS (50 lines)
setupEventListeners()

// STARTUP (10 lines)
DOMContentLoaded listener
```

**Key Functions:**

| Function | Lines | Purpose |
|----------|-------|---------|
| `initializeApp()` | 20 | Bootstrap everything |
| `initializeMap()` | 15 | Create Leaflet map |
| `loadRoutes()` | 25 | Fetch & draw routes |
| `drawRoute()` | 30 | Draw single route polyline |
| `updateVehicles()` | 25 | Fetch vehicle positions |
| `updateBusMarkers()` | 35 | Sync markers with vehicles |
| `createBusMarker()` | 30 | Create single marker |
| `setupEventListeners()` | 50 | Bind UI controls |

### `css/style.css`
```css
/* Layout (30 lines) */
html, body, #map             ← Full-screen

/* Leaflet Overrides (20 lines) */
.leaflet-popup-content       ← Custom popup styling

/* Status Panel (80 lines) */
.status-panel                ← Positioned absolute, top-right
.status-header               ← Gradient background
.status-content              ← Scrollable content
.refresh-btn                 ← Interactive button

/* Map Features (40 lines) */
.bus-marker                  ← Styled circle with emoji
.route-line                  ← Polyline styling
@keyframes pulse             ← Update animation

/* Mobile (30 lines) */
@media (max-width: 768px)    ← Responsive panel
```

### `server/server.js`
```javascript
// Express setup (15 lines)
const app = express()
app.use(express.static('.'))
app.use(express.json())

// Startup (5 lines)
initializeShapes()

// Endpoints (20 lines)
GET /api/vehicles            ← fetchVehiclePositions()
GET /api/routes              ← getRoutes()
GET /health                  ← Simple uptime

// Fallback (5 lines)
GET /*                       ← Serve index.html

// Start (10 lines)
app.listen(PORT)
```

### `server/config.js`
```javascript
// Centralized configuration
SOUND_TRANSIT_API_KEY        ← From .env
GTFS_REALTIME_URL            ← Sound Transit endpoint
PORT                         ← Server port
CACHE_DURATION_MS            ← 7 seconds
REFRESH_INTERVAL_MS          ← 12 seconds
MAP_CENTER_LAT/LNG           ← Seattle
MAP_ZOOM                     ← 11
SHAPES_FILE_PATH             ← ./data/shapes.txt
ROUTES_FILE_PATH             ← ./data/routes.txt
```

### `server/fetchRealtime.js`
```javascript
// Vehicle cache object
vehicleCache = {
  data: [],                  ← Array of vehicles
  timestamp: 0               ← When fetched
}

// Main function
fetchVehiclePositions()      ← Called by GET /api/vehicles
├─ Check cache (7s)
├─ If stale:
│   ├─ axios.get() protobuf
│   ├─ transit.FeedMessage.decode()
│   ├─ Extract vehicle entities
│   └─ Format as JSON
└─ Return data

// Helper function
getCachedVehicles()          ← Return cache without fetching
```

### `server/loadShapes.js`
```javascript
// Shapes cache object
shapesCache = {
  routes: [],                ← GeoJSON features
  shapeMap: {},              ← shape_id → coordinates
  routeMap: {},              ← route_id → metadata
  timestamp: 0
}

// Load functions
loadShapesData()             ← Parse shapes.txt
loadRoutesData()             ← Parse routes.txt
buildGeoJSON()               ← Create features
getColorForRoute()           ← Hash-based color
initializeShapes()           ← Called once on startup
getRoutes()                  ← Called by GET /api/routes
```

---

## Key Code Patterns

### 1. Error Handling
```javascript
// Frontend
try {
  const response = await fetch('/api/vehicles')
  const result = await response.json()
  if (!result.success) return
} catch (error) {
  console.error('Error:', error)
  // Gracefully degrade
}

// Backend
try {
  const vehicles = await fetchVehiclePositions()
  res.json({ success: true, data: vehicles })
} catch (error) {
  res.status(500).json({ success: false, error: error.message })
}
```

### 2. Caching Strategy
```javascript
// Backend
if (now - cache.timestamp < CACHE_DURATION_MS) {
  return cache.data  ← Fresh, return immediately
}
// Fetch fresh data...
cache = { data: newData, timestamp: now }

// Frontend (implicit)
// Polls every 12 seconds regardless
// Server handles caching internally
```

### 3. Map Updates
```javascript
// Only update changed markers
busMarkers.forEach(marker => {
  // Update position
  marker.setLatLng([newLat, newLon])
  // Update popup
  marker.setPopupContent(newContent)
})

// Remove missing vehicles
vehicleIds.forEach(id => {
  if (!newVehicles.has(id)) {
    map.removeLayer(marker)
  }
})
```

### 4. Event Delegation
```javascript
// Simple event binding (no framework needed)
document.getElementById('refresh-btn').addEventListener('click', updateVehicles)

// Checkbox binding
document.getElementById('show-routes').addEventListener('change', (e) => {
  routeLayers.forEach(layer => {
    if (e.target.checked) {
      map.addLayer(layer)
    } else {
      map.removeLayer(layer)
    }
  })
})
```

---

## Data Flows

### Vehicle Position Update Cycle

```
Frontend: updateVehicles()
  ↓
fetch('/api/vehicles')
  ↓
Backend: GET /api/vehicles
  ├─ Check cache (7s)
  ├─ If fresh: return cache
  └─ If stale:
      ├─ axios.get(GTFS_REALTIME_URL + API_KEY)
      ├─ transit.FeedMessage.decode(protobuf)
      ├─ Format: {id, route, lat, lon, timestamp}
      └─ Cache + return
  ↓
Frontend: receives JSON array
  ↓
Frontend: updateBusMarkers()
  ├─ Track which vehicles are current
  ├─ Remove old markers
  ├─ Update existing markers:
  │   ├─ setLatLng()
  │   └─ setPopupContent()
  └─ Create new markers:
      ├─ createBusMarker()
      ├─ L.divIcon() with emoji
      ├─ L.marker().addTo(map)
      └─ Store in state.busMarkers
  ↓
Frontend: updateBusCount()
  └─ Update UI with count
```

### Route Load Cycle (Once at Startup)

```
Frontend: loadRoutes()
  ↓
fetch('/api/routes')
  ↓
Backend: GET /api/routes
  └─ If not cached:
      ├─ loadShapesData()
      │   ├─ fs.readFileSync(shapes.txt)
      │   ├─ csv-parse all rows
      │   └─ Group by shape_id
      ├─ loadRoutesData()
      │   ├─ fs.readFileSync(routes.txt)
      │   ├─ csv-parse all rows
      │   └─ Link to shapes
      └─ buildGeoJSON()
          └─ Create {Feature} array
  ↓
Frontend: receives GeoJSON
  ↓
Frontend: drawRoute() for each route
  ├─ Extract coordinates
  ├─ Create L.polyline()
  ├─ Add popup
  ├─ Add to map
  └─ Store in state.routeLayers
  ↓
Frontend: updateRouteCount()
  └─ Update UI with count
```

---

## Performance Optimizations

### 1. Server-Side Caching
```javascript
// 7-second cache prevents API quota overuse
const CACHE_DURATION_MS = 7000

// Even if frontend polls every 12 seconds,
// it gets fresh data without burning API quota
```

### 2. Smart Marker Updates
```javascript
// Only markers that moved get updated
if (existingMarker) {
  existingMarker.setLatLng([lat, lon])  ← Only position
  updateMarkerPopup()                    ← Only if vehicle changed
}

// Vs. removing and recreating all markers (slower)
```

### 3. One-Time Route Loading
```javascript
// Routes loaded once at startup
if (shapesCache.routes.length === 0) {
  initializeShapes()  ← Parse GTFS once, cache in memory
}

// Vs. re-parsing every request
```

### 4. CSS Animations
```css
/* Hardware-accelerated */
@keyframes pulse {
  transform: scale(1.2);  ← GPU accelerated
  box-shadow: 0 4px 12px; ← GPU accelerated
}
```

---

## Testing & Debugging

### Manual API Testing
```bash
# Test vehicle endpoint
curl http://localhost:3000/api/vehicles | jq .

# Test routes endpoint
curl http://localhost:3000/api/routes | jq .

# Test health
curl http://localhost:3000/health | jq .
```

### Browser Console Testing
```javascript
// Check state
console.log(state)

// Manually call functions
updateVehicles()
loadRoutes()
startAutoRefresh()

// Check map
console.log(state.map)
console.log(state.busMarkers)
console.log(state.routeLayers)
```

### Server Logs
```bash
npm run dev

# Watch for:
# ✓ Fetched X vehicle positions
# ✓ Loaded Y route shapes
# Error messages
```

---

## Common Modifications

### Add Timestamp to Popup
```javascript
// In updateMarkerPopup()
const updateTime = new Date(timestamp).toLocaleString()
const popupContent = `
  <h3>Bus ${id}</h3>
  <p>Updated: ${updateTime}</p>
`
```

### Filter Routes by Type
```javascript
// In loadRoutes()
const busRoutes = state.routes.filter(route => 
  route.properties.route_type === 3  // Bus only
)
```

### Custom Bus Colors by Route
```javascript
// In createBusMarker()
const routeColors = {
  '1': '#FF0000',
  '2': '#00FF00',
  '40': '#0000FF',
}
const color = routeColors[route] || '#667eea'
```

### Add Real-Time Speed/Bearing
```javascript
// Vehicle data already includes bearing
const bearing = vehicle.bearing
// Use SVG arrow icon with rotation:
// transform: rotate(${bearing}deg)
```

---

## Extension Points

### To Add Features...

**More data (speed, passengers, etc):**
- Modify `fetchRealtime.js` to extract additional fields
- Update type in comment
- Pass through API response
- Display in popup

**Database persistence:**
- Add SQLite/PostgreSQL connection
- Store vehicles in DB on each fetch
- Query historical data
- Show bus locations over time

**Authentication:**
- Add `passport.js` middleware
- Protect routes
- Store user preferences

**Real-time push (WebSocket):**
- Replace polling with Socket.io
- Server pushes updates when available
- Reduces latency significantly

**Advanced filtering:**
- Add UI to filter by route
- Add search by vehicle ID
- Add geofence alerts

---

## Deployment Considerations

### Environment Variables
```bash
# Required
SOUND_TRANSIT_API_KEY=...

# Optional
PORT=3000
NODE_ENV=production
SHAPES_FILE_PATH=./data/shapes.txt
ROUTES_FILE_PATH=./data/routes.txt
```

### Production Build
```bash
npm install --production  ← Only prod dependencies
npm start                ← No nodemon
```

### Docker Container
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

---

## Useful Commands

```bash
# Development
npm run dev          ← With auto-reload
npm start           ← Production mode

# Debugging
node --inspect server/server.js  ← Chrome DevTools
npm run dev         ← Check console output

# Testing
curl http://localhost:3000/api/vehicles
curl http://localhost:3000/health

# Dependencies
npm list            ← Check versions
npm outdated        ← Check updates
npm audit           ← Security check
```

---

## Code Quality Standards

✅ **Applied in This Project:**
- Comments explaining major blocks
- Modular functions (10-30 lines)
- Consistent naming (camelCase)
- Error handling with fallbacks
- Responsive CSS with media queries
- Proper async/await usage
- No global variables (except state object)

---

## Resources for Developers

- **Leaflet API** - https://leafletjs.com/reference.html
- **GeoJSON Spec** - https://geojson.org/
- **GTFS Spec** - https://developers.google.com/transit/gtfs
- **GTFS-RT Spec** - https://developers.google.com/transit/gtfs-realtime
- **Protobuf** - https://developers.google.com/protocol-buffers

---

**Happy coding! 👨‍💻**
