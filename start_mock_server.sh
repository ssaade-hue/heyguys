#!/bin/bash
# Quick Start: Mock API Server

echo "🚀 Starting King County Metro Bus Tracker with Mock API..."
echo ""

# Check if Python 3 is available
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed"
    exit 1
fi

# Kill any existing mock API server
echo "🛑 Stopping any existing server..."
pkill -f "python3 mock_api.py" 2>/dev/null || true
sleep 1

# Start the mock API server
echo "✅ Starting mock API server..."
cd "$(dirname "$0")"
nohup python3 mock_api.py 3000 > /tmp/mock_api.log 2>&1 &
sleep 2

# Verify it's running
echo "🔍 Verifying server is running..."
if python3 -c "import urllib.request; urllib.request.urlopen('http://localhost:3000/api/vehicles').read()" 2>/dev/null; then
    echo "✅ Mock API Server is running!"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "🌐 Open your browser to:"
    echo ""
    echo "   → http://localhost:3000"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "📍 Features:"
    echo "  • 15 mock buses on the map"
    echo "  • Updates every 12 seconds"
    echo "  • Click buses for details"
    echo "  • Manual refresh button"
    echo ""
    echo "🛑 To stop the server:"
    echo "  pkill -f 'python3 mock_api.py'"
    echo ""
else
    echo "❌ Server failed to start"
    echo "📋 Check logs: tail -f /tmp/mock_api.log"
    exit 1
fi
