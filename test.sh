#!/bin/bash

echo "=========================================="
echo "  API Testing"
echo "=========================================="
echo ""

API_URL="http://localhost:3000/api"

echo "1. Health Check"
curl -s "$API_URL/health" | grep -q '"success":true' && echo "✓ API running" || echo "✗ API down"
echo ""

echo "2. Get All Articles"
response=$(curl -s "$API_URL/articles")
count=$(echo "$response" | grep -o '"count":[0-9]*' | grep -o '[0-9]*')
echo "✓ Found $count articles"
echo ""

echo "3. Get Latest Article"
response=$(curl -s "$API_URL/articles/latest/one")
title=$(echo "$response" | grep -o '"title":"[^"]*"' | head -1 | cut -d'"' -f4)
echo "✓ Latest: $title"
echo ""

echo "=========================================="
echo "  ✓ Tests Complete"
echo "=========================================="
