# Developer Collaboration Platform - Docker Full Stack

A production-ready, fully Dockerized Developer Collaboration Platform showcasing real-world DevOps practices, microservices architecture, and modern web technologies.

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Directory Structure](#directory-structure)
- [Docker Configuration](#docker-configuration)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [WebSocket Events](#websocket-events)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [DevOps Best Practices](#devops-best-practices)

## Project Overview

**ColabHub** is a Developer Collaboration Platform that enables teams to:
- Create and manage projects collaboratively
- Assign and track tasks in real-time
- Invite team members with role-based access control
- Monitor activity logs and real-time updates
- Communicate seamlessly through WebSocket connections

This project demonstrates enterprise-grade Docker containerization, microservices architecture, and production-ready configurations suitable for a DevOps portfolio.

## Architecture

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       │ HTTP/WebSocket
       ▼
┌──────────────┐
│    Nginx     │ (Reverse Proxy & Load Balancer)
│ (Port 80)    │
└──────┬───────┘
       │
   ┌───┴─────────┬──────────────┐
   │             │              │
   ▼             ▼              ▼
┌────────┐  ┌────────┐    ┌──────────┐
│Frontend│  │Backend │    │ WebSocket│
│React   │  │Express │    │  Socket  │
├────────┤  ├────────┤    │          │
│3000    │  │3001    │    │ io       │
└────┬───┘  └───┬────┘    │          │
     │          │         └────┬─────┘
     │          │              │
     │      ┌───┴──────────────┴─────┐
     │      │                        │
     │      ▼                        ▼
     │   ┌──────────┐         ┌──────────┐
     │   │ MongoDB  │         │  Redis   │
     │   │ (Data)   │         │(Cache)   │
     │   │27017     │         │6379      │
     │   └──────────┘         └──────────┘
     │
     └─────────────────┬──────────────────┐
                       │                  │
                       ▼                  ▼
                    ┌──────────┐    ┌──────────┐
                    │ Database │    │ Activity │
                    │ Storage  │    │  Logging │
                    └──────────┘    └──────────┘
                       │
                       ▼
                    ┌──────────┐
                    │  Worker  │
                    │ Service  │
                    │(Bull)    │
                    │3001      │
                    └──────────┘
```

## Tech Stack

### Frontend
- **React 18** with hooks and modern JavaScript (ES6+)
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Socket.io Client** - Real-time WebSocket connection
- **Axios** - HTTP client for API calls
- **Zustand** - Lightweight state management
- **React Router** - Client-side routing

### Backend
- **Node.js 18** - JavaScript runtime
- **Express.js** - Web application framework
- **Socket.io** - Real-time bidirectional communication
- **WebSockets** - For live collaboration features
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling

### DevOps & Infrastructure
- **Docker** - Container runtime
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Reverse proxy and web server
- **Redis** - In-memory cache and session store
- **Bull** - Job queue (background processing)

### Security & Logging
- **JWT (JSON Web Tokens)** - Authentication
- **bcryptjs** - Password hashing
- **express-rate-limit** - API rate limiting
- **Winston** - Structured logging
- **CORS** - Cross-origin resource sharing

## Features

### Core Functionality
✅ **User Authentication**
- Register and login with JWT tokens
- Secure password hashing with bcrypt
- Token-based authentication

✅ **Project Management**
- Create and manage projects
- Add team members with role-based access
- Project description and metadata

✅ **Task Management**
- Create, assign, and update tasks
- Track task status (pending, in-progress, completed)
- Priority levels (low, medium, high)
- Due date management

✅ **Real-Time Collaboration**
- Socket.io WebSocket connections
- Live activity feeds
- Real-time task updates
- User presence awareness

✅ **Role-Based Access Control (RBAC)**
- Three-tier role system: Owner, Admin, Contributor
- Permission-based operations
- Resource access control

✅ **Activity Logging**
- Complete audit trail
- Activity feed per project
- TTL-based auto-expiration (30 days)
- User action tracking

✅ **Security Features**
- API rate limiting (100 req/15min)
- Authentication rate limiting (5 attempts)
- JWT token expiration (7 days)
- CORS configuration
- Input validation

✅ **Scalability**
- Multi-container architecture
- Horizontal scaling ready
- Load balancing with Nginx
- Background job processing
- Resource limits and reservations

## Prerequisites

### Required
- **Docker** (version 20.10+)
- **Docker Compose** (version 1.29+)
- **Git** (for cloning the repository)

### Optional (for development)
- **Node.js 18+**
- **npm or yarn**
- **MongoDB Compass**
- **Postman** (API testing)

### System Requirements
- **Disk Space**: Minimum 5GB
- **RAM**: Minimum 2GB (recommended 4GB)
- **Ports**: 80, 3000, 3001, 27017, 6379 must be available

## Quick Start

### 1. Clone and Setup

\`\`\`bash
# Clone the repository
git clone https://github.com/yourusername/docker-full-stack.git
cd Docker-full-stack

# Copy environment file
cp .env.example .env

# Update .env with your values (especially JWT_SECRET and SMTP credentials)
nano .env
\`\`\`

### 2. Build and Run

\`\`\`bash
# Build all images and start containers
docker-compose up --build

# Run in background
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v
\`\`\`

### 3. Access the Application

Once running, access:
- **Frontend**: http://localhost:3000
- **API**: http://localhost:3001/api
- **Health Check**: http://localhost:3001/health
- **Nginx**: http://localhost (proxy)

### 4. Create Your First Account

1. Open http://localhost:3000
2. Click "Get Started"
3. Sign up with your details
4. Start creating projects!

## Directory Structure

\`\`\`
Docker-full-stack/
├── frontend/                      # React frontend application
│   ├── src/
│   │   ├── components/           # Reusable components
│   │   ├── pages/                # Page components
│   │   ├── hooks/                # Custom React hooks
│   │   ├── utils/                # Utility functions
│   │   ├── store/                # State management (Zustand)
│   │   ├── App.jsx               # Main app component
│   │   ├── main.jsx              # Entry point
│   │   └── index.css             # Global styles
│   ├── public/                   # Static assets
│   ├── index.html                # HTML template
│   ├── vite.config.js            # Vite configuration
│   ├── tailwind.config.js        # Tailwind configuration
│   ├── Dockerfile                # Multi-stage Docker build
│   ├── .dockerignore             # Docker ignore file
│   ├── .env.example              # Environment template
│   └── package.json              # Dependencies
│
├── backend/                      # Express backend API
│   ├── src/
│   │   ├── controllers/          # Request handlers
│   │   ├── models/               # MongoDB schemas
│   │   ├── routes/               # API routes
│   │   ├── middleware/           # Express middleware
│   │   ├── config/               # Configuration files
│   │   ├── utils/                # Utility functions
│   │   └── server.js             # Express server setup
│   ├── tests/                    # Test files
│   ├── Dockerfile                # Multi-stage Docker build
│   ├── .dockerignore             # Docker ignore file
│   ├── .env.example              # Environment template
│   └── package.json              # Dependencies
│
├── worker/                       # Background worker service
│   ├── src/
│   │   └── worker.js             # Bull queue processor
│   ├── Dockerfile                # Docker build
│   ├── .env.example              # Environment template
│   └── package.json              # Dependencies
│
├── nginx/                        # Nginx reverse proxy
│   └── nginx.conf               # Nginx configuration
│
├── docker-compose.yml            # Multi-container orchestration
├── .env.example                  # Global environment template
└── README.md                     # This file
\`\`\`

## Docker Configuration

### Multi-Stage Builds

**Frontend Build**:
- Stage 1: Build React app with Vite
- Stage 2: Serve with Node/Serve package
- Result: Optimized production image

**Backend Build**:
- Stage 1: Install dependencies
- Stage 2: Copy dependencies and source code
- Uses dumb-init for proper signal handling
- Result: Lightweight production image

### Health Checks

All containers include health checks:
\`\`\`yaml
healthcheck:
  test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://localhost:3000/"]
  interval: 30s
  timeout: 3s
  start_period: 40s
  retries: 3
\`\`\`

### Container Restart Policies

\`\`\`yaml
restart: unless-stopped
\`\`\`
Automatically restarts containers unless explicitly stopped.

### Resource Limits

\`\`\`yaml
deploy:
  resources:
    limits:
      cpus: '1'
      memory: 512M
    reservations:
      cpus: '0.5'
      memory: 256M
\`\`\`

Prevents containers from consuming excessive resources.

### Volumes & Persistence

- **mongo_data**: MongoDB database storage
- **mongo_config**: MongoDB configuration
- **redis_data**: Redis cache data
- **backend_logs**: Application logs
- **worker_logs**: Worker service logs

## Environment Variables

### Core Variables
\`\`\`env
NODE_ENV=production           # App environment
PORT=3001                    # Backend port
\`\`\`

### Database
\`\`\`env
MONGODB_ROOT_USER=admin
MONGODB_ROOT_PASSWORD=changeme
MONGODB_URI=mongodb://admin:changeme@mongo:27017/colab-hub?authSource=admin
\`\`\`

### Authentication
\`\`\`env
JWT_SECRET=your-secret-key-change-in-production
\`\`\`

### URLs
\`\`\`env
FRONTEND_URL=http://localhost:3000
VITE_API_URL=http://localhost:3001/api
VITE_SOCKET_URL=http://localhost:3001
\`\`\`

### Email (SMTP)
\`\`\`env
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_SECURE=false
SMTP_USER=your-user
SMTP_PASSWORD=your-password
SMTP_FROM=noreply@colab-hub.com
\`\`\`

### Logging
\`\`\`env
LOG_LEVEL=info              # winston log level
\`\`\`

## API Documentation

### Authentication Endpoints

**Register User**
\`\`\`http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass123"
}

Response: 201 Created
{
  "token": "eyJhbGc...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
\`\`\`

**Login**
\`\`\`http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepass123"
}

Response: 200 OK
{
  "token": "eyJhbGc...",
  "user": { ... }
}
\`\`\`

### Project Endpoints

**Create Project**
\`\`\`http
POST /api/projects
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "My Awesome Project",
  "description": "Project description"
}

Response: 201 Created
{ ... project object ... }
\`\`\`

**Get All Projects**
\`\`\`http
GET /api/projects
Authorization: Bearer <token>

Response: 200 OK
[
  { ... project object ... },
  { ... project object ... }
]
\`\`\`

**Get Project Details**
\`\`\`http
GET /api/projects/:id
Authorization: Bearer <token>

Response: 200 OK
{ ... project object with members ... }
\`\`\`

**Add Team Member**
\`\`\`http
POST /api/projects/members
Authorization: Bearer <token>
Content-Type: application/json

{
  "projectId": "507f1f77bcf86cd799439011",
  "email": "team@example.com",
  "role": "contributor"
}

Response: 200 OK
{ ... updated project object ... }
\`\`\`

### Task Endpoints

**Create Task**
\`\`\`http
POST /api/projects/:projectId/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Implement feature X",
  "description": "Task description",
  "priority": "high"
}

Response: 201 Created
{ ... task object ... }
\`\`\`

**Get Project Tasks**
\`\`\`http
GET /api/projects/:projectId/tasks
Authorization: Bearer <token>

Response: 200 OK
[ { ... task objects ... } ]
\`\`\`

**Update Task**
\`\`\`http
PATCH /api/projects/:projectId/tasks/:taskId
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "in-progress",
  "assignee": "507f1f77bcf86cd799439012"
}

Response: 200 OK
{ ... updated task object ... }
\`\`\`

**Delete Task**
\`\`\`http
DELETE /api/projects/:projectId/tasks/:taskId
Authorization: Bearer <token>

Response: 200 OK
{ "message": "Task deleted" }
\`\`\`

### Activity Endpoints

**Get Project Activity**
\`\`\`http
GET /api/projects/:projectId/activities
Authorization: Bearer <token>

Response: 200 OK
[
  {
    "_id": "...",
    "project": "...",
    "user": { "name": "John", "email": "john@example.com" },
    "action": "Created task: Implement feature",
    "timestamp": "2024-03-10T10:30:00Z"
  }
]
\`\`\`

### Health & Status

**Health Check**
\`\`\`http
GET /health

Response: 200 OK
{
  "status": "healthy",
  "timestamp": "2024-03-10T10:30:00Z"
}
\`\`\`

## WebSocket Events

### Client Events (Emit)

**Join Project**
\`\`\`javascript
socket.emit('join-project', projectId)
\`\`\`

**Leave Project**
\`\`\`javascript
socket.emit('leave-project', projectId)
\`\`\`

**Send Activity Update**
\`\`\`javascript
socket.emit('send-activity', {
  projectId: "...",
  userId: "...",
  action: "Updated task status",
  timestamp: new Date()
})
\`\`\`

### Server Events (Listen)

**Activity Update**
\`\`\`javascript
socket.on('activity-update', (activity) => {
  console.log('New activity:', activity)
})
\`\`\`

## Deployment

### Production Checklist

- [ ] Change `JWT_SECRET` to a strong random string
- [ ] Configure SMTP credentials for email service
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS/SSL on reverse proxy
- [ ] Configure firewall rules
- [ ] Set up monitoring and alerting
- [ ] Configure log rotation
- [ ] Enable database backups
- [ ] Configure resource limits
- [ ] Enable health checks

### Minimal Production Deployment

\`\`\`bash
# 1. Create .env file
cp .env.example .env
# Edit .env with production values

# 2. Build images
docker-compose build

# 3. Deploy
docker-compose up -d

# 4. Verify all services are healthy
docker-compose ps
docker-compose logs --tail=50
\`\`\`

### Scaling

\`\`\`bash
# Scale backend service to 3 instances
docker-compose up -d --scale backend=3

# Scale worker service to 5 instances
docker-compose up -d --scale worker=5
\`\`\`

## Troubleshooting

### Services Not Starting

\`\`\`bash
# Check logs
docker-compose logs -f

# Inspect specific service
docker-compose logs -f backend

# Verify containers are running
docker-compose ps
\`\`\`

### Database Connection Issues

\`\`\`bash
# Check MongoDB health
docker-compose exec mongo mongosh -u admin -p admin --authenticationDatabase admin --eval "db.adminCommand('ping')"

# Verify connection string
echo $MONGODB_URI
\`\`\`

### Port Already in Use

\`\`\`bash
# Find process using port 3001
lsof -i :3001    # macOS/Linux
netstat -ano | findstr :3001  # Windows

# Option 1: Change port in docker-compose.yml
# Option 2: Stop conflicting process
\`\`\`

### Memory Issues

\`\`\`bash
# Check docker resource usage
docker stats

# Increase memory limits in docker-compose.yml
deploy:
  resources:
    limits:
      memory: 1G
\`\`\`

### Redis Connection Failed

\`\`\`bash
# Check if Redis is running
docker-compose ps redis

# Test Redis connection
docker-compose exec redis redis-cli ping

# Check Redis logs
docker-compose logs redis
\`\`\`

## DevOps Best Practices Implemented

### 1. **Container Optimization**
✅ Multi-stage Docker builds reduce image size
✅ Alpine Linux base images (lightweight)
✅ Minimal attack surface
✅ Proper signal handling with dumb-init

### 2. **Health Checks**
✅ All containers have health checks
✅ Automatic restart on failure
✅ Gradual startup delay (start_period)

### 3. **Logging & Monitoring**
✅ Winston structured logging
✅ Log rotation with docker json-file driver
✅ Activity audit trail
✅ Error tracking and reporting

### 4. **Security**
✅ JWT authentication with expiration
✅ Password hashing with bcrypt
✅ API rate limiting
✅ CORS configuration
✅ Input validation

### 5. **Scalability**
✅ Stateless API design
✅ Horizontal scaling ready
✅ Load balancing via Nginx
✅ Resource limits and reservations

### 6. **Reliability**
✅ Persistent volumes for data
✅ Container restart policies
✅ Graceful shutdown handling
✅ Connection pooling

### 7. **Networking**
✅ Bridge network for service communication
✅ Port exposure control
✅ Service discovery via DNS
✅ Reverse proxy configuration

### 8. **Development & Testing**
✅ Environment-based configuration
✅ Development and production profiles
✅ API test suite included
✅ Mock data support

## Performance Considerations

### Database Performance
- MongoDB connection pooling
- Index optimization on frequently queried fields
- TTL indexes for activity log expiration

### API Performance
- Rate limiting prevents abuse
- Response caching via Redis
- Efficient query projection

### Frontend Performance
- Vite for fast builds and HMR
- Tailwind CSS for optimized styles
- Code splitting via React Router

## Security Considerations

### API Security
- HTTPS in production (configure Nginx)
- JWT token validation
- Request validation and sanitization
- CORS whitelist

### Database Security
- Authentication enabled
- Atlas network access controls
- Connection string encryption
- Regular backups

### Infrastructure Security
- Container vulnerability scanning
- Network segmentation
- Secret management (use secrets manager in production)
- Regular updates and patching

## Contributing

Contributions are welcome! Please follow these guidelines:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues and questions:
- Open an GitHub issue
- Check existing documentation
- Review Docker logs

## Acknowledgments

This project demonstrates production-ready practices from:
- Docker best practices
- Kubernetes-inspired patterns
- DevOps methodologies
- CNCF recommendations
