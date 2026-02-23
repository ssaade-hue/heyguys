#!/usr/bin/env python3
"""
Mock API server for King County Metro Bus Tracker
Simulates live vehicle positions for testing without Sound Transit API
"""

from http.server import HTTPServer, SimpleHTTPRequestHandler
import json
import os
import sys
import random
from datetime import datetime
from pathlib import Path

class APIHandler(SimpleHTTPRequestHandler):
    """HTTP handler that serves API endpoints and static files"""
    
    def do_GET(self):
        """Handle GET requests"""
        if self.path == '/api/vehicles':
            self.handle_vehicles()
        elif self.path == '/api/routes':
            self.handle_routes()
        elif self.path == '/health':
            self.handle_health()
        else:
            # Serve static files, but don't list directories
            if self.path.endswith('/'):
                self.path = '/index.html'
            super().do_GET()
    
    def handle_vehicles(self):
        """Mock vehicle positions endpoint"""
        vehicles = self.generate_mock_vehicles()
        response = {
            'success': True,
            'count': len(vehicles),
            'timestamp': int(datetime.now().timestamp() * 1000),
            'data': vehicles
        }
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps(response).encode())
    
    def handle_routes(self):
        """Mock routes endpoint"""
        response = {
            'success': True,
            'count': 0,
            'timestamp': int(datetime.now().timestamp() * 1000),
            'data': []
        }
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps(response).encode())
    
    def handle_health(self):
        """Health check endpoint"""
        response = {
            'status': 'ok',
            'timestamp': datetime.now().isoformat(),
            'uptime': 'mock-server'
        }
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps(response).encode())
    
    def generate_mock_vehicles(self):
        """Generate mock vehicle data for Seattle area"""
        vehicles = []
        routes = ['1', '2', '3', '4', '5', '6', '7', '8', '40', '62', '70']
        
        # Seattle center and surrounding area bounds
        center_lat = 47.6062
        center_lng = -122.3321
        radius = 0.1  # ~10km
        
        for i in range(15):  # Generate 15 random buses
            route = random.choice(routes)
            # Random position within Seattle area
            lat = center_lat + random.uniform(-radius, radius)
            lng = center_lng + random.uniform(-radius, radius)
            
            vehicles.append({
                'id': f'vehicle_{i+1}',
                'route': route,
                'lat': lat,
                'lon': lng,
                'bearing': random.randint(0, 360),
                'timestamp': int(datetime.now().timestamp() * 1000)
            })
        
        return vehicles
    
    def log_message(self, format, *args):
        """Suppress default logging"""
        if '/api/' in (args[0] if args else ''):
            print(f"[{datetime.now().strftime('%H:%M:%S')}] {format % args}")

def run_server(port=3000):
    """Start the mock API server"""
    server_address = ('', port)
    httpd = HTTPServer(server_address, APIHandler)
    
    print(f"\n╔════════════════════════════════════════════╗")
    print(f"║  Mock API Server (Python)                  ║")
    print(f"║  http://localhost:{port}                         ║")
    print(f"║  Endpoints:                                ║")
    print(f"║    GET /api/vehicles                       ║")
    print(f"║    GET /api/routes                         ║")
    print(f"║    GET /health                             ║")
    print(f"╚════════════════════════════════════════════╝\n")
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n✓ Server stopped")
        httpd.server_close()

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 3000
    run_server(port)
