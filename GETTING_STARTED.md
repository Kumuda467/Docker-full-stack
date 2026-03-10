# Getting Started Guide

## Quickest Way to Run

### Prerequisites
- Docker (v20.10+)
- Docker Compose (v1.29+)
- Git

### Step 1: Clone the Project
\`\`\`bash
git clone https://github.com/yourusername/docker-full-stack.git
cd Docker-full-stack
\`\`\`

### Step 2: Configure Environment
\`\`\`bash
# Create .env file from template
cp .env.example .env

# If you want to customize (optional)
# nano .env
\`\`\`

### Step 3: Start Everything
\`\`\`bash
# Build and start all services
docker-compose up --build

# Or run in background
docker-compose up -d --build

# Watch the logs (if running in background)
docker-compose logs -f
\`\`\`

### Step 4: Access the Application
- **Frontend**: http://localhost:3000
- **API**: http://localhost:3001/api
- **Nginx Proxy**: http://localhost

### Step 5: Create Your Account
1. Go to http://localhost:3000
2. Click "Get Started"
3. Sign up with email and password
4. Create your first project!

## Useful Commands

\`\`\`bash
# View all running containers
docker-compose ps

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop services
docker-compose down

# Remove everything (including data)
docker-compose down -v

# Restart services
docker-compose restart

# Execute command in container
docker-compose exec backend npm test
docker-compose exec mongo mongosh -u admin -p admin --authenticationDatabase admin
\`\`\`

## Using Makefile (Recommended)

\`\`\`bash
# View all available commands
make help

# Start services
make up

# View logs
make logs

# Check health
make health

# Stop services
make down

# Clean everything
make clean

# Open backend shell
make shell-backend

# Open MongoDB shell
make shell-mongo
\`\`\`

## Testing the API

### Using cURL

\`\`\`bash
# Register a user
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'

# Response: { "token": "...", "user": { ... } }

# Save the token
TOKEN="your-token-here"

# Create a project
curl -X POST http://localhost:3001/api/projects \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My First Project",
    "description": "My awesome project"
  }'

# Get all projects
curl -X GET http://localhost:3001/api/projects \
  -H "Authorization: Bearer $TOKEN"

# Health check
curl http://localhost:3001/health
\`\`\`

### Using Postman

1. Import the collection from the repository
2. Set the `{{base_url}}` variable: `http://localhost:3001/api`
3. Set the `{{token}}` variable after login
4. Start making API calls

## Database Access

### MongoDB

\`\`\`bash
# Connect using MongoDB shell
docker-compose exec mongo mongosh -u admin -p admin --authenticationDatabase admin

# Inside mongo shell
use colab-hub
db.users.find()
db.projects.find()
db.tasks.find()
db.activities.find()
\`\`\`

### Redis

\`\`\`bash
# Connect to Redis
docker-compose exec redis redis-cli

# Inside redis-cli
PING
SELECT 0
KEYS *
\`\`\`

## Viewing Logs

\`\`\`bash
# All services
docker-compose logs -f

# Specific number of lines
docker-compose logs -f --tail=50

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongo
docker-compose logs -f worker

# Follow logs with timestamps
docker-compose logs -f --timestamps
\`\`\`

## Common Issues & Solutions

### Issue: Port Already in Use

\`\`\`bash
# Find process using the port
lsof -i :3001    # macOS/Linux
netstat -ano | findstr :3001  # Windows

# Either stop that process or change the port in docker-compose.yml
\`\`\`

### Issue: Services Keep Restarting

\`\`\`bash
# Check the logs
docker-compose logs -f

# Common causes:
# 1. Database not ready yet - wait a few seconds
# 2. Connection string incorrect - check .env file
# 3. Missing dependencies - run docker-compose build again
\`\`\`

### Issue: Can't Connect to MongoDB

\`\`\`bash
# Check MongoDB is running
docker-compose ps | grep mongo

# Check MongoDB logs
docker-compose logs mongo

# Test MongoDB connection
docker-compose exec mongo mongosh -u admin -p admin --authenticationDatabase admin --eval "db.adminCommand('ping')"
\`\`\`

### Issue: Frontend Not Loading

\`\`\`bash
# Check if frontend container is running
docker-compose ps frontend

# Check frontend logs
docker-compose logs frontend

# Try accessing directly (not through Nginx)
# Frontend: http://localhost:3000
# API: http://localhost:3001/api
\`\`\`

## Performance Tips

1. **First run may be slow** - Docker needs to download base images
2. **Use `docker-compose up -d`** to run in background
3. **Monitor resource usage**: `docker stats`
4. **Check logs regularly** during initial setup: `docker-compose logs -f`

## Clean Up

\`\`\`bash
# Stop services
docker-compose down

# Remove images
docker rmi docker-full-stack_frontend
docker rmi docker-full-stack_backend
docker rmi docker-full-stack_worker

# Remove volumes (WARNING: deletes all data)
docker volume prune

# Remove everything
docker system prune -a -v
\`\`\`

## Next Steps

1. Explore the API endpoints in [README.md](README.md)
2. Customize the application for your needs
3. Set up monitoring and logging for production
4. Deploy to your cloud provider (AWS, Google Cloud, Azure, etc.)

## Need Help?

- Check the [README.md](README.md) for detailed documentation
- Review [docker-compose.yml](docker-compose.yml) for configuration
- Check container logs: `docker-compose logs`
- Verify all services are healthy: `docker-compose ps`

Happy coding! 🚀
