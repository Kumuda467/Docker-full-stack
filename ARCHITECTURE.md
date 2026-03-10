# Architecture & Design Documentation

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
│                      (React Frontend)                            │
└────────────────────────────┬────────────────────────────────────┘
                             │
                    HTTP/WebSocket
                             │
     ┌───────────────────────┴───────────────────────┐
     │                                               │
┌────▼────────┐                         ┌───────────▼──────┐
│  Nginx      │ (Load Balancer &        │  API Gateway     │
│ Reverse     │  Reverse Proxy)         │  (Express)       │
│ Proxy       │                         │                  │
└────┬────────┘                         └───────────┬──────┘
     │                                              │
     │          ┌─────────────────────────────────┌┴────────┐
     │          │                                 │         │
     │   ┌──────▼──────┐         ┌────────────┐  │    ┌────▼──────┐
     │   │  Frontend   │         │ WebSocket  │  │    │  Worker   │
     │   │  Server     │         │  Handler   │  │    │  Service  │
     │   │  (Vite)     │         │ (Socket.io)│  │    │  (Bull)   │
     │   └─────────────┘         └────────────┘  │    └─────┬─────┘
     │                                            │          │
     │                                      ┌─────▼──────┐   │
     │                                      │ Middleware │   │
     │                                      │  Stack     │   │
     │                                      │ - Auth     │   │
     │                                      │ - RateLimit│   │
     │                                      │ - Logging  │   │
     │                                      └─────┬──────┘   │
     │                                            │          │
     └────────────────────┬─────────────────────┬┴──────┬───┘
                          │                     │      │
        ┌─────────────────┼─────────────────────┼──────┼─────┐
        │                 │                     │      │     │
   ┌────▼────┐    ┌──────▼──────┐    ┌─────────▼──┐ ┌─┴────▼──┐
   │ MongoDB  │    │   Redis     │    │ File System│ │Message   │
   │ Database │    │   Cache     │    │  Logs      │ │ Queue    │
   │          │    │             │    │            │ │(Bull)    │
   └──────────┘    └─────────────┘    └────────────┘ └──────────┘
```

## Component Architecture

### Frontend (React + Vite)

**Responsibilities**:
- User interface and interaction
- Local state management using Zustand
- API communication via Axios
- Real-time socket.io connections
- Responsive design with Tailwind CSS

**Key Components**:
- Navigation (global navigation bar)
- Auth Pages (login/register)
- Dashboard (projects list)
- ProjectDetail (project workspace)
- ProjectCard (reusable component)

**State Management**:
- useAuthStore (Zustand) - global auth state
- Local component state (useState)
- URL parameters for routing

### Backend (Express.js + Socket.io)

**Responsibilities**:
- REST API endpoints
- WebSocket real-time updates
- Authentication and authorization
- Database operations
- Error handling and logging

**Layers**:
1. **Routes** - Define API endpoints
2. **Controllers** - Handle business logic
3. **Middleware** - Authentication, rate limiting, logging
4. **Models** - MongoDB schemas
5. **Config** - Database, logger, email setup

**Key Features**:
- JWT-based authentication
- RBAC (Role-Based Access Control)
- Real-time WebSocket communication
- Activity logging for audit trails

### Worker Service (Node.js + Bull)

**Responsibilities**:
- Background job processing
- Email sending
- Notification handling
- Long-running tasks

**Queue Types**:
- Email Queue - Email notifications
- Notification Queue - In-app notifications

## Data Flow

### Authentication Flow

```
User
  │
  └─► Register/Login
        │
        └─► Express Controller
              │
              ├─► Hash password (register)
              └─► Verify credentials (login)
                    │
                    └─► Generate JWT token
                          │
                          └─► Return token + user data
                                │
                                └─► Store in localStorage
                                      │
                                      └─► Send in Authorization header
```

### Project Creation Flow

```
User clicks "New Project"
  │
  └─► Frontend Modal
        │
        └─► POST /api/projects
              │
              ├─► Authentication Middleware (verify JWT)
              ├─► projectController.createProject
              │   │
              │   ├─► Validate input
              │   ├─► Create project doc in MongoDB
              │   └─► Create activity log entry
              │
              ├─► Emit WebSocket event
              │   │
              │   └─► Broadcast to all clients in project room
              │
              └─► Return created project
                    │
                    └─► Frontend updates UI
```

### Real-Time Update Flow

```
Task Status Change
  │
  ├─► PATCH /api/projects/:id/tasks/:taskId
  │     │
  │     ├─► Update in MongoDB
  │     ├─► Create Activity Log
  │     └─► Emit WebSocket event
  │           │
  │           └─► io.to(`project-${projectId}`).emit('activity-update')
  │
  └─► All connected clients receive update
        │
        └─► Frontend updates UI in real-time
```

## Database Schema

### Users Collection

```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  avatar: String (optional),
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Projects Collection

```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  owner: ObjectId (ref: User),
  members: [
    {
      user: ObjectId (ref: User),
      role: String (owner|admin|contributor)
    }
  ],
  isPublic: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Tasks Collection

```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  project: ObjectId (ref: Project),
  assignee: ObjectId (ref: User),
  status: String (pending|in-progress|completed),
  priority: String (low|medium|high),
  dueDate: Date,
  createdBy: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

### Activities Collection

```javascript
{
  _id: ObjectId,
  project: ObjectId (ref: Project),
  user: ObjectId (ref: User),
  userEmail: String,
  action: String,
  entityType: String (project|task|member),
  entityId: ObjectId,
  timestamp: Date (TTL: 30 days),
  createdAt: Date,
  updatedAt: Date
}
```

## Security Architecture

### Authentication & Authorization

**JWT Structure**:
```javascript
{
  id: userId,
  email: userEmail,
  name: userName,
  exp: expirationTime
}
```

**RBAC (Role-Based Access Control)**:
- **Owner**: Full control, can manage all aspects
- **Admin**: Can manage tasks and members
- **Contributor**: Can view and work on tasks

### Security Measures

1. **Password Security**
   - Hashed with bcrypt (10 salt rounds)
   - Never stored in plain text
   - Minimum validation on registration

2. **API Security**
   - JWT token validation on all protected routes
   - Request rate limiting (100 req/15min)
   - Auth rate limiting (5 attempts/15min)
   - CORS configuration

3. **Data Security**
   - MongoDB authentication enabled
   - Connection strings secured via environment
   - sensitive data in logs redacted

4. **Network Security**
   - Nginx reverse proxy
   - SSL/TLS in production (via reverse proxy)
   - Service-to-service communication via bridge network

## Scalability Considerations

### Horizontal Scaling

The application is designed to scale horizontally:

1. **Stateless APIs**: No session stored on specific servers
2. **Shared Database**: All instances use same MongoDB
3. **Shared Cache**: Redis for distributed caching
4. **Message Queue**: Bull queue for distributed job processing
5. **Load Balancing**: Nginx routes traffic across instances

### Vertical Scaling

Resource limits are configurable in docker-compose.yml:
```yaml
deploy:
  resources:
    limits:
      cpus: '1'
      memory: 512M
```

### Database Optimization

1. **Indexing**: Important fields indexed
2. **Connection Pooling**: Mongoose connection pooling
3. **Query Optimization**: Projection limits data transfer
4. **TTL Indexes**: Auto-expiring activity logs

## Deployment Patterns

### Development Pattern

```bash
docker-compose up --build
# All services with hot reload where applicable
# Data persists across restarts
```

### Production Pattern

```bash
docker-compose -f docker-compose.yml push
docker pull image:latest
docker-compose up -d
# Load balancing with health checks
# Automatic restart on failure
# Resource constraints enforced
```

### CI/CD Integration

```
Code Push
  │
  ├─► Run Tests
  ├─► Build Docker Images
  ├─► Push to Registry
  ├─► Run Security Scans
  └─► Deploy to Production
```

## Monitoring & Observability

### Logging Strategy

**At Multiple Layers**:
- Frontend: Console logs (dev), errors reported to backend
- Backend: Winston structured logs (file + console)
- Database: MongoDB operation logs
- Container: Docker JSON file logging driver

**Log Levels**:
- ERROR: Application errors
- WARN: Warnings
- INFO: General information
- DEBUG: Detailed debugging info

### Health Checks

**Implemented at Container Level**:
- HTTP endpoint checks
- Database connectivity checks
- Service availability verification

**DIV at Application Level**:
- `/health` endpoint
- Database connection validation
- External service checks

### Metrics Collection Points

- API response times
- Database operation times
- Error rates
- Active user connections
- Queue job status

## Performance Optimization

### Frontend Optimization

1. **Build Optimization**
   - Vite for instant feedback
   - Tree-shaking unused code
   - Code splitting per route

2. **Runtime Optimization**
   - Virtual scrolling for large lists
   - Lazy loading of components
   - Debouncing user input

### Backend Optimization

1. **Database Optimization**
   - Connection pooling
   - Query optimization
   - Caching frequently accessed data

2. **API Optimization**
   - Response compression
   - Pagination on large datasets
   - Conditional requests (ETag/Last-Modified)

### Infrastructure Optimization

1. **Image Optimization**
   - Multi-stage builds
   - Alpine Linux base images
   - Minimal dependencies

2. **Resource Optimization**
   - Resource limits enforced
   - CPU and memory reservation
   - Efficient container startup

## Disaster Recovery

### Data Backup Strategy

1. **MongoDB Backups**
   - Daily automated backups
   - Point-in-time recovery capability
   - Off-site backup storage

2. **Volume Backups**
   - Persistent volume snapshots
   - Incremental backups

### Recovery Procedures

1. **Container Failure**
   - Automatic restart via restart policy
   - Health check triggers restart

2. **Database Failure**
   - Restore from backup
   - Manual recovery procedure

3. **Complete System Failure**
   - Redeploy from docker-compose.yml
   - Restore database from backups

## Technology Rationale

### Why These Technologies?

1. **React + Vite**: Fast development, optimal performance
2. **Express.js**: Lightweight, proven, large ecosystem
3. **Socket.io**: Easy real-time communication, fallback support
4. **MongoDB**: Flexible schema, easy scaling, document-based
5. **Docker**: Consistency across environments, easy deployment
6. **Redis**: Fast caching, distributed job queue support
7. **Nginx**: Proven reverse proxy, excellent performance
8. **Bull**: Reliable job queue, distributed task processing

## Future Enhancements

1. Kubernetes deployment
2. GraphQL API alternative
3. Microservices decomposition
4. Machine learning for task prioritization
5. Advanced analytics and reporting
6. Mobile app (React Native)
7. API versioning strategy
8. Webhook support for integrations
