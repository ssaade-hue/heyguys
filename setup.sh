#!/bin/bash

# King County Metro Bus Tracker - Quick Start Script
# This script sets up and runs the application

echo "🚌 King County Metro Bus Tracker Setup"
echo "========================================"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 14+"
    exit 1
fi

echo "✓ Node.js $(node --version) detected"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✓ Dependencies installed"

# Create .env file
echo ""
echo "🔑 Setting up environment variables..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✓ Created .env file (please edit with your API key)"
    echo ""
    echo "  Edit .env and add your Sound Transit API key:"
    echo "  Get one free at: https://www.soundtransit.org/contact-us"
else
    echo "✓ .env file already exists"
fi

# Create data directory
echo ""
echo "📁 Setting up data directories..."
mkdir -p data

echo "✓ Data directory ready"
echo ""

echo "========================================"
echo "✅ Setup complete!"
echo ""
echo "📖 Next steps:"
echo "  1. Edit .env file with your API key"
echo "  2. (Optional) Add GTFS data to data/ directory"
echo "  3. Run: npm run dev"
echo ""
echo "🌐 Open http://localhost:3000"
echo ""
