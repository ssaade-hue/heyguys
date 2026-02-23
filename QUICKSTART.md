# 🚌 King County Metro Bus Tracker - Quick Start

## ⚡ 60-Second Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Add Your API Key
```bash
cp .env.example .env
# Edit .env and add SOUND_TRANSIT_API_KEY
```

Get a free API key from: https://www.soundtransit.org/contact-us

### 3. Run the Server
```bash
npm run dev
```

### 4. Open in Browser
```
http://localhost:3000
```

## 🎯 What You'll See

✅ **Live Buses** - Red/blue markers showing real-time vehicle positions
✅ **Route Lines** - Colored polylines showing each route's path (if GTFS data added)
✅ **Status Panel** - Vehicle count, update times, refresh controls

## 📊 Adding GTFS Static Data (Routes)

Routes will display if you add GTFS data. Otherwise, you'll just see live buses.

### To Add Route Lines:
1. Download GTFS from: https://www.kingcounty.gov/depts/transportation/metro/GTFS.page
2. Extract the ZIP
3. Copy these files to the `data/` directory:
   ```bash
   cp shapes.txt data/
   cp routes.txt data/
   ```
4. Restart the server

**Result:** Colored route lines will appear on the map!

## 🛠️ Development

### Run in Development Mode (auto-reload)
```bash
npm run dev
```

### Run in Production Mode
```bash
npm start
```

### Monitor API Endpoints
```bash
curl http://localhost:3000/api/vehicles
curl http://localhost:3000/api/routes
curl http://localhost:3000/health
```

## 📝 Configuration

### Change Refresh Interval
Edit `server/config.js`:
```javascript
CACHE_DURATION_MS: 7000,      // Backend cache (ms)
REFRESH_INTERVAL_MS: 12000,   // Frontend polling (ms)
```

### Change Map Center (Seattle by default)
Edit `js/main.js`:
```javascript
const config = {
  mapCenter: [47.6062, -122.3321],  // [lat, lon]
  mapZoom: 11,
};
```

### Use Different Tile Layer
Edit `js/main.js`, replace the `L.tileLayer()` call:

**Stamen Terrain:**
```javascript
L.tileLayer('https://tiles.stadiamaps.com/tiles/stamen_terrain/{z}/{x}/{y}.png', {
  attribution: '© Stamen, © OpenStreetMap',
  maxZoom: 18,
}).addTo(state.map);
```

**Dark Mode (CartoDB):**
```javascript
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png', {
  attribution: '© CartoDB',
  maxZoom: 19,
}).addTo(state.map);
```

## 🐛 Common Issues

### "Cannot GET /" - Server not running
```bash
npm run dev
```
Then visit http://localhost:3000

### "No vehicles showing" - Invalid/missing API key
1. Get API key from https://www.soundtransit.org/contact-us
2. Add to `.env`: `SOUND_TRANSIT_API_KEY=your_key`
3. Restart: `npm run dev`

### "Route lines not showing" - Missing GTFS data
1. Download from: https://www.kingcounty.gov/depts/transportation/metro/GTFS.page
2. Copy `shapes.txt` and `routes.txt` to `data/` folder
3. Restart server

### "Port already in use" - Change port
```bash
PORT=3001 npm run dev
```

## 📁 Project Files

```
index.html          ← Main page (Leaflet + CDN resources)
js/main.js          ← Frontend app (Leaflet map, bus markers, polling)
css/style.css       ← Map & UI styling
server/server.js    ← Express API server
server/config.js    ← Configuration
server/fetchRealtime.js  ← GTFS-Realtime decoding
server/loadShapes.js     ← GTFS static data parsing
.env.example        ← Environment template (copy to .env)
package.json        ← Node dependencies
```

## 🎮 UI Controls

- **🚌 Buses toggle** - Show/hide live bus markers
- **Routes toggle** - Show/hide route lines
- **Auto Refresh toggle** - Enable/disable automatic updates
- **Refresh Now button** - Manually fetch fresh data
- **Panel collapse** - Minimize status panel
- **Click bus markers** - See route, vehicle ID, timestamp

## 📊 Performance

- **Smart Caching** - Backend caches for 7 seconds
- **Efficient Updates** - Only updates changed markers
- **No Framework Overhead** - Vanilla JavaScript
- **Free Tiles** - OpenStreetMap tiles (no API tokens)

## 🚀 Deployment

### Simple Node.js Server
```bash
npm install --production
npm start
```

Visit: `http://localhost:3000`

### Deploy to Heroku
```bash
heroku create your-app-name
heroku config:set SOUND_TRANSIT_API_KEY=your_key
git push heroku main
```

### Deploy to DigitalOcean/AWS/Azure
Same steps - just need Node.js and npm installed.

## 📚 Learn More

- **GTFS Format** - https://developers.google.com/transit/gtfs
- **Leaflet Maps** - https://leafletjs.com/
- **Sound Transit** - https://www.soundtransit.org/
- **OpenStreetMap** - https://www.openstreetmap.org/

## ❓ Need Help?

1. Check server logs: `npm run dev`
2. Test API: `curl http://localhost:3000/api/vehicles`
3. Check browser console (F12) for JavaScript errors
4. Verify API key is valid and has quota

---

**Happy tracking! 🚌**
