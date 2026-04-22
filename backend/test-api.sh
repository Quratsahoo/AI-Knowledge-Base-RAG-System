#!/bin/bash

# API Testing Script for NestJS RAG System
TENANT_ID="demo-tenant"
API_URL="http://localhost:3001/api"
SAMPLE_FILE="/tmp/sample.txt"

echo "================================"
echo "NestJS RAG System - API Tests"
echo "================================"
echo ""

# Create sample test file
echo "Creating sample document..."
cat > "$SAMPLE_FILE" << 'DOCEOF'
NestJS is a progressive Node.js framework for building efficient, reliable and scalable server-side applications.
It uses TypeScript by default and combines OOP, FP, and FRP elements.
NestJS is built on top of Express and provides a layer of abstraction above the common Node.js frameworks.
The framework provides a rich ecosystem for building robust applications.
DOCEOF

echo "✓ Sample document created at $SAMPLE_FILE"
echo ""

# Test 1: Upload document
echo "📤 TEST 1: Uploading document..."
echo "curl -X POST \"$API_URL/documents/upload\" -H \"x-tenant-id: $TENANT_ID\" -F \"files=@$SAMPLE_FILE\""
echo ""

UPLOAD_RESPONSE=$(curl -s -X POST "$API_URL/documents/upload" \
  -H "x-tenant-id: $TENANT_ID" \
  -F "files=@$SAMPLE_FILE")

echo "Response:"
echo "$UPLOAD_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$UPLOAD_RESPONSE"
echo ""

# Test 2: Missing tenant header
echo "🔐 TEST 2: Testing Tenant Validation (missing x-tenant-id)..."
echo "curl -X POST \"$API_URL/chat/query\" -H \"Content-Type: application/json\" -d '{\"question\": \"Test\"}'"
echo ""

TENANT_RESPONSE=$(curl -s -X POST "$API_URL/chat/query" \
  -H "Content-Type: application/json" \
  -d '{"question": "Test"}')

echo "Response (should be Unauthorized):"
echo "$TENANT_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$TENANT_RESPONSE"
echo ""

echo "================================"
echo "✅ API Tests Complete!"
echo "================================"
