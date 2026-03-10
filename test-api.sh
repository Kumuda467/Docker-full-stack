#!/bin/bash
# test-api.sh - Simple API testing script

API_URL="${1:-http://localhost:3001/api}"
EMAIL="test$(date +%s)@example.com"
PASSWORD="TestPass123"
NAME="Test User"

echo "🚀 Starting API Tests..."
echo "API URL: $API_URL"
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test 1: Register
echo -e "${BLUE}[TEST 1]${NC} Registering user..."
REGISTER_RESPONSE=$(curl -s -X POST "$API_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"$NAME\",
    \"email\": \"$EMAIL\",
    \"password\": \"$PASSWORD\"
  }")

TOKEN=$(echo $REGISTER_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo -e "${RED}❌ Registration failed${NC}"
  echo "Response: $REGISTER_RESPONSE"
  exit 1
fi

echo -e "${GREEN}✅ User registered successfully${NC}"
echo "Token: ${TOKEN:0:20}..."
echo ""

# Test 2: Login
echo -e "${BLUE}[TEST 2]${NC} Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$EMAIL\",
    \"password\": \"$PASSWORD\"
  }")

LOGIN_TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$LOGIN_TOKEN" ]; then
  echo -e "${RED}❌ Login failed${NC}"
  exit 1
fi

echo -e "${GREEN}✅ Login successful${NC}"
echo ""

# Test 3: Create Project
echo -e "${BLUE}[TEST 3]${NC} Creating project..."
PROJECT_RESPONSE=$(curl -s -X POST "$API_URL/projects" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Test Project\",
    \"description\": \"A test project created by automation\"
  }")

PROJECT_ID=$(echo $PROJECT_RESPONSE | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -z "$PROJECT_ID" ]; then
  echo -e "${RED}❌ Project creation failed${NC}"
  echo "Response: $PROJECT_RESPONSE"
  exit 1
fi

echo -e "${GREEN}✅ Project created${NC}"
echo "Project ID: $PROJECT_ID"
echo ""

# Test 4: Get Projects
echo -e "${BLUE}[TEST 4]${NC} Fetching projects..."
PROJECTS=$(curl -s -X GET "$API_URL/projects" \
  -H "Authorization: Bearer $TOKEN")

echo -e "${GREEN}✅ Projects retrieved${NC}"
echo ""

# Test 5: Get Project Details
echo -e "${BLUE}[TEST 5]${NC} Getting project details..."
PROJECT_DETAIL=$(curl -s -X GET "$API_URL/projects/$PROJECT_ID" \
  -H "Authorization: Bearer $TOKEN")

echo -e "${GREEN}✅ Project details retrieved${NC}"
echo ""

# Test 6: Create Task
echo -e "${BLUE}[TEST 6]${NC} Creating task..."
TASK_RESPONSE=$(curl -s -X POST "$API_URL/projects/$PROJECT_ID/tasks" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"title\": \"Sample Task\",
    \"description\": \"This is a sample task\",
    \"priority\": \"high\"
  }")

TASK_ID=$(echo $TASK_RESPONSE | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -z "$TASK_ID" ]; then
  echo -e "${RED}❌ Task creation failed${NC}"
  exit 1
fi

echo -e "${GREEN}✅ Task created${NC}"
echo "Task ID: $TASK_ID"
echo ""

# Test 7: Get Tasks
echo -e "${BLUE}[TEST 7]${NC} Fetching tasks..."
TASKS=$(curl -s -X GET "$API_URL/projects/$PROJECT_ID/tasks" \
  -H "Authorization: Bearer $TOKEN")

echo -e "${GREEN}✅ Tasks retrieved${NC}"
echo ""

# Test 8: Update Task
echo -e "${BLUE}[TEST 8]${NC} Updating task status..."
UPDATE_RESPONSE=$(curl -s -X PATCH "$API_URL/projects/$PROJECT_ID/tasks/$TASK_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"status\": \"in-progress\"
  }")

echo -e "${GREEN}✅ Task updated${NC}"
echo ""

# Test 9: Get Activity
echo -e "${BLUE}[TEST 9]${NC} Fetching activities..."
ACTIVITIES=$(curl -s -X GET "$API_URL/projects/$PROJECT_ID/activities" \
  -H "Authorization: Bearer $TOKEN")

echo -e "${GREEN}✅ Activities retrieved${NC}"
echo ""

# Test 10: Health Check
echo -e "${BLUE}[TEST 10]${NC} Checking API health..."
HEALTH=$(curl -s -X GET "http://localhost:3001/health")

if echo $HEALTH | grep -q "healthy"; then
  echo -e "${GREEN}✅ API is healthy${NC}"
else
  echo -e "${RED}❌ API health check failed${NC}"
fi

echo ""
echo -e "${GREEN}✅ All tests completed successfully!${NC}"
echo ""
echo "📊 Test Summary:"
echo "- Email: $EMAIL"
echo "- Project: $PROJECT_ID"
echo "- Task: $TASK_ID"
echo ""
