#!/bin/bash

# Test the healthcare API authentication

BASE_URL="http://localhost:8080"

echo "🏥 Healthcare API Authentication Test"
echo "=================================="

# Test 1: Health check
echo "1. Testing health endpoint..."
curl -s "$BASE_URL/health" && echo " ✅ Health check passed"

# Test 2: Register a new user
echo -e "\n2. Registering a new user..."
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "role": "admin",
    "name": "Test User"
  }')

echo "Register response: $REGISTER_RESPONSE"

# Test 3: Login with the new user
echo -e "\n3. Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }')

echo "Login response: $LOGIN_RESPONSE"

# Extract token from response (assuming JSON format {"token": "..."})
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | grep -o '[^"]*$')

if [ ! -z "$TOKEN" ]; then
  echo "✅ Token received: ${TOKEN:0:20}..."
  
  # Test 4: Access protected endpoint
  echo -e "\n4. Testing protected endpoint..."
  curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/auth/me"
  echo -e "\n"
  
  # Test 5: Create a prescription
  echo -e "\n5. Testing prescription creation..."
  curl -s -X POST "$BASE_URL/prescriptions" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "patient_id": 1,
      "physician_id": 1,
      "drug_id": 1,
      "quantity": 30,
      "sig": "Take twice daily with food"
    }'
  echo -e "\n"
  
  # Test 6: Get analytics
  echo -e "\n6. Testing analytics endpoint..."
  curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/analytics/top-drugs?limit=5"
  echo -e "\n"
  
else
  echo "❌ No token received from login"
fi

echo -e "\n=================================="
echo "Test completed"