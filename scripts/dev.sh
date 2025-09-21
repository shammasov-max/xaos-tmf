#!/bin/bash

echo "================================================"
echo "           XAOS Development Environment"
echo "================================================"

# Change to project root directory
cd "$(dirname "$0")/.."

# Check if Docker is running
echo "Checking Docker status..."
if ! docker info >/dev/null 2>&1; then
    echo "ERROR: Docker is not running. Please start Docker Desktop and try again."
    exit 1
fi

# Check if .env file exists, if not copy from .env.example
if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        echo "Creating .env file from .env.example..."
        cp ".env.example" ".env"
        echo "NOTICE: Please review and update the .env file with your configuration."
    else
        echo "ERROR: .env.example file not found. Please create environment configuration."
        exit 1
    fi
fi

# Start Docker Compose services
echo "Starting Docker services (PostgreSQL & Redis)..."
cd docker
docker-compose up -d
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to start Docker services."
    exit 1
fi

# Wait for services to be ready
echo "Waiting for services to be ready..."
sleep 10

# Check service health
echo "Checking service health..."
docker-compose ps

# Go back to project root
cd ..

# Check if node_modules exist in core and web
echo "Checking dependencies..."
if [ ! -d "core/node_modules" ]; then
    echo "Installing core dependencies..."
    cd core
    npm install
    cd ..
fi

if [ ! -d "web/node_modules" ]; then
    echo "Installing web dependencies..."
    cd web
    npm install
    cd ..
fi

# Start the applications
echo "================================================"
echo "Starting development servers..."
echo "================================================"
echo "Core API will be available at: http://localhost:3001"
echo "Web application will be available at: http://localhost:3000"
echo "PostgreSQL available at: localhost:5432"
echo "Redis available at: localhost:6379"
echo "================================================"

# Start core application in background
echo "Starting Core API server..."
cd core
npm run dev &
CORE_PID=$!
cd ..

# Wait a moment for core to start
sleep 3

# Start web application in background
echo "Starting Web application..."
cd web
npm run dev &
WEB_PID=$!
cd ..

echo ""
echo "All services started successfully!"
echo ""
echo "Core API PID: $CORE_PID"
echo "Web App PID: $WEB_PID"
echo ""
echo "To stop all services:"
echo "  - Kill processes: kill $CORE_PID $WEB_PID"
echo "  - Stop Docker: docker-compose -f docker/docker-compose.yml down"
echo "To view logs: docker-compose -f docker/docker-compose.yml logs -f"
echo ""
echo "Press Ctrl+C to stop all services..."

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "Stopping services..."
    kill $CORE_PID $WEB_PID 2>/dev/null
    cd docker
    docker-compose down
    echo "All services stopped."
    exit 0
}

# Trap Ctrl+C
trap cleanup SIGINT

# Wait for user to stop
wait