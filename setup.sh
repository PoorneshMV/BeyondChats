#!/bin/bash

echo "=========================================="
echo "  BeyondChats Project Setup"
echo "=========================================="
echo ""

if ! command -v node &> /dev/null; then
    echo "✗ Node.js not installed"
    echo "Please install from https://nodejs.org/"
    exit 1
fi

echo "✓ Node.js: $(node --version)"
echo ""

install_deps() {
    echo "Installing $1..."
    cd "$2" && npm install --silent && cd - > /dev/null
    echo "✓ $1 ready"
}

install_deps "API Server" "laravel-api"
install_deps "Enhancement Script" "nodejs-script"
install_deps "React Frontend" "react-frontend"

echo ""
echo "=========================================="
echo "  ✓ Setup Complete!"
echo "=========================================="
echo ""
echo "Start services:"
echo "  1. cd laravel-api && npm start"
echo "  2. cd nodejs-script && npm start"
echo "  3. cd react-frontend && npm start"
echo ""
