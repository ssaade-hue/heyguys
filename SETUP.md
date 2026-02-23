# King County Metro Bus Tracker 🚌

A real-time web application displaying live King County Metro bus positions and static route shapes on an interactive map. Uses **Leaflet** + **OpenStreetMap** (no API tokens required).

## ✨ Features

- **Live Bus Positions** - Real-time vehicle locations from GTFS-Realtime protobuf data
- **Static Route Lines** - Route shapes from GTFS shapes.txt rendered as polylines
- **Interactive Map** - Leaflet-based mapping with OpenStreetMap tiles
- **Auto-Refresh** - Updates every 10-15 seconds with smart caching
- **Full Responsive Design** - Works seamlessly on desktop and mobile
- **Unique Route Colors** - Consistent colors for each route
- **Detailed Bus Popups** - Route, vehicle ID, and last update timestamp

## 🛠️ Technology Stack

### Backend
- **Node.js** + **Express** - REST API server
- **gtfs-realtime-bindings** - Protobuf decoding for real-time data
- **csv-parse** - GTFS static data parsing

### Frontend
- **Leaflet.js** - Interactive mapping library
- **OpenStreetMap** - Free, open-source tile layer
- **Vanilla JavaScript** - No frameworks, lightweight and fast

## 📋 Installation

### Prerequisites
- **Node.js 14+** and npm
- **Sound Transit API key** (free: https://www.soundtransit.org/contact-us)
- **GTFS static data** (optional, for route lines: https://www.kingcounty.gov/depts/transportation/metro/GTFS.page)

### 1️⃣ Install Dependencies
```bash
npm install
```

### 2️⃣ Set Up Environment Variables
```bash
cp .env.example .env
```

Edit `.env` and add your Sound Transit API key:
```
SOUND_TRANSIT_API_KEY=your_key_here
PORT=3000
NODE_ENV=development
```

### 3️⃣ Add GTFS Data (Optional)
To display route lines, download and extract GTFS data from King County Metro, then copy:
```bash
mkdir -p data
cp /path/to/shapes.txt data/
cp /path/to/routes.txt data/
```

**Note:** App works without GTFS data—live buses will display, but route lines won't.

### 4️⃣ Run the Application

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Open `http://localhost:3000` in your browser.

## 🚀 API Endpoints

### `GET /api/vehicles`
Returns current vehicle positions with caching
```json
{
  "success": true,
  "count": 150,
  "timestamp": 1677000000000,
  "data": [
    {
      "id": "5001",
      "route": "1",
      "lat": 47.6062,
      "lon": -122.3321,
      "bearing": 45,
      "timestamp": 1677000000000
    }
  ]
}
```

### `GET /api/routes`
Returns all routes with GeoJSON geometries
```json
{
  "success": true,
  "count": 90,
  "data": [
    {
      "type": "Feature",
      "properties": {
        "route_id": "1",
        "route_short_name": "1",
        "route_long_name": "University District - Downtown Seattle",
        "route_color": "#FF6B6B"
      },
      "geometry": {
        "type": "LineString",
        "coordinates": [[-122.3321, 47.6062], [-122.3331, 47.6072]]
      }
    }
  ]
}
```

### `GET /health`
Health check endpoint
```json
{
  "status": "ok",
  "timestamp": "2024-02-23T12:00:00Z",
  "uptime": 3600
}
```

## ⚙️ Configuration

### Refresh Interval
Edit `server/config.js`:
```javascript
CACHE_DURATION_MS: 7000,      // Backend caches for 7 seconds
REFRESH_INTERVAL_MS: 12000,   // Frontend polls every 12 seconds
```

### Map Center & Zoom
Edit `js/main.js`:
```javascript
const config = {
  mapCenter: [47.6062, -122.3321],  // [lat, lon]
  mapZoom: 11,
  refreshInterval: 12000,
};
```

### Alternative Tile Providers

**Stamen Terrain (requires attribution):**
```javascript
L.tileLayer('https://tiles.stadiamaps.com/tiles/stamen_terrain/{z}/{x}/{y}.png', {
  attribution: '© Stamen Design, © OpenStreetMap',
  maxZoom: 18,
}).addTo(state.map);
```

**CartoDB Positron:**
```javascript
L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png', {
  attribution: '© CartoDB',
  maxZoom: 19,
}).addTo(state.map);
```

**Esri World Imagery:**
```javascript
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
  attribution: '© Esri',
  maxZoom: 18,
}).addTo(state.map);
```

## 🐛 Troubleshooting

### No vehicles appearing
1. ✓ API key is valid and has quota remaining
2. ✓ Network connection is active
3. Check logs: `npm run dev`
4. Test endpoint: `curl http://localhost:3000/api/vehicles`

### Route lines not showing
1. ✓ `data/shapes.txt` and `data/routes.txt` exist
2. ✓ Files are valid CSV with required columns
3. Check server logs for parsing errors
4. Test: `curl http://localhost:3000/api/routes`

### High CPU usage
- Increase `CACHE_DURATION_MS` (7000→10000)
- Increase `REFRESH_INTERVAL_MS` (12000→20000)
- Toggle route visibility with checkbox to reduce rendering

### CORS errors
The backend serves both API and frontend from the same origin, so CORS shouldn't occur. If running frontend/backend separately, add CORS middleware to `server/server.js`:
```javascript
const cors = require('cors');
app.use(cors());
```

## 📊 Performance

- **Caching**: Vehicle positions cached for 7 seconds to minimize API calls
- **Smart Updates**: Only markers that changed position are updated
- **Lazy Loading**: Routes loaded once on app startup
- **OpenStreetMap**: Heavily optimized tile delivery (zoom 0-19)

## 📁 Project Structure

```
king-county-metro-tracker/
├── index.html           # Main HTML
├── package.json         # Dependencies
├── .env.example         # Environment template
├── README.md            # This file
├── css/
│   └── style.css       # Full-screen map styling
├── js/
│   └── main.js         # Frontend application (450+ lines)
├── img/
│   └── placeholder.jpg  # Static assets
├── server/
│   ├── server.js       # Express API server
│   ├── config.js       # Configuration
│   ├── fetchRealtime.js # GTFS-RT protobuf decoding
│   └── loadShapes.js   # GTFS static data parsing
└── data/
    ├── shapes.txt      # GTFS route shapes (add manually)
    └── routes.txt      # GTFS route metadata (add manually)
```

## 📚 Key Code Features

### Real-Time Vehicle Fetching
- Protobuf decoding via `gtfs-realtime-bindings`
- Automatic 7-second caching
- Error handling with fallback to cached data

### Static Route Loading
- CSV parsing of `shapes.txt` for polylines
- CSV parsing of `routes.txt` for metadata
- Automatic color assignment via hash function

### Frontend Map Updates
- Leaflet polyline rendering for routes
- DivIcon-based bus markers with CSS animations
- Smooth marker updates without page refresh
- Configurable visibility toggles

## 🌐 Open-Source Dependencies

All dependencies are well-maintained and open-source:
- **express** - MIT License
- **gtfs-realtime-bindings** - Apache 2.0
- **csv-parse** - MIT License
- **leaflet** - BSD-2-Clause

## 🔗 Resources

- [GTFS Specification](https://developers.google.com/transit/gtfs)
- [GTFS-Realtime Specification](https://developers.google.com/transit/gtfs-realtime)
- [Leaflet Documentation](https://leafletjs.com/)
- [Sound Transit](https://www.soundtransit.org/)
- [OpenStreetMap](https://www.openstreetmap.org/)
- [King County Metro GTFS](https://www.kingcounty.gov/depts/transportation/metro/GTFS.page)

## 📝 License

MIT License - See LICENSE file for details

---

**Built with ❤️ for Seattle's public transit**
