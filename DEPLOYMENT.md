# Production Deployment Guide

## Pre-Deployment Checklist

### Security
- [ ] Change all default credentials
- [ ] Generate strong `JWT_SECRET` (use `openssl rand -base64 32`)
- [ ] Configure SMTP with real email provider
- [ ] Enable HTTPS/SSL on reverse proxy
- [ ] Configure firewall rules
- [ ] Enable rate limiting (already configured)
- [ ] Set up CORS whitelist
- [ ] Remove debug logging

### Performance
- [ ] Optimize Docker resource limits
- [ ] Set up database indexing
- [ ] Configure caching headers
- [ ] Enable gzip compression
- [ ] Test load under expected traffic

### Monitoring
- [ ] Set up logging aggregation (ELK, Splunk, etc.)
- [ ] Configure alerting
- [ ] Set up APM (New Relic, DataDog, etc.)
- [ ] Monitor container health
- [ ] Set up database monitoring

### Backup & Recovery
- [ ] Configure database backups
- [ ] Test restore procedures
- [ ] Set up offsite backup storage
- [ ] Document recovery procedures
- [ ] Create incident response plan

## Environment Configuration for Production

Create a production `.env` file:

```bash
# Environment
NODE_ENV=production

# Database (use managed database service in production)
MONGODB_ROOT_USER=secure_username
MONGODB_ROOT_PASSWORD=$(openssl rand -base64 32)  # Generate strong password
MONGODB_URI=mongodb://secure_username:password@mongo-instance:27017/colab-hub?authSource=admin&replicaSet=rs0

# Authentication
JWT_SECRET=$(openssl rand -base64 32)  # Generate strong secret

# URLs
FRONTEND_URL=https://yourdomain.com
VITE_API_URL=https://yourdomain.com/api
VITE_SOCKET_URL=https://yourdomain.com

# API Configuration
PORT=3001
LOG_LEVEL=warn  # Reduce logging verbosity

# Email Service (use production SMTP)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_SECURE=true
SMTP_USER=apikey
SMTP_PASSWORD=SG.your-sendgrid-api-key
SMTP_FROM=noreply@yourdomain.com
```

## Deployment Options

### Option 1: Cloud Providers (Recommended)

#### AWS (ECS/Fargate)
```bash
# Push images to ECR
aws ecr get-login-password | docker login --username AWS --password-stdin <account>.dkr.ecr.<region>.amazonaws.com
docker tag docker-full-stack_backend:latest <account>.dkr.ecr.<region>.amazonaws.com/colab-hub-backend:latest
docker push <account>.dkr.ecr.<region>.amazonaws.com/colab-hub-backend:latest

# Use ECS Task Definition for deployment
aws ecs create-service --cluster production --task-definition colab-hub --desired-count 3
```

#### Google Cloud (GKE)
```bash
# Push to Google Container Registry
docker tag docker-full-stack_backend:latest gcr.io/project-id/colab-hub-backend:latest
docker push gcr.io/project-id/colab-hub-backend:latest

# Deploy with kubectl
kubectl apply -f kubernetes-manifests/
```

#### Azure (ACI/AKS)
```bash
# Push to Azure Container Registry
az acr build --registry myregistry --image colab-hub-backend:latest .

# Deploy to ACI
az container create --resource-group production --name colab-hub-backend --image myregistry.azurecr.io/colab-hub-backend
```

### Option 2: Docker Swarm

```bash
# Initialize swarm
docker swarm init

# Create secrets
echo "jwt-secret-key" | docker secret create jwt_secret -
echo "db-password" | docker secret create db_password -

# Deploy stack
docker stack deploy -c docker-compose.yml colab-hub

# Scale services
docker service scale colab-hub_backend=3
docker service scale colab-hub_worker=5
```

### Option 3: VPS with Docker Compose

```bash
# Connect to remote server
ssh user@production-server.com

# Clone repository
git clone https://github.com/yourusername/docker-full-stack.git
cd docker-full-stack

# Copy production configuration
scp .env.production user@production-server.com:.env

# Start services
docker-compose up -d

# Set up reverse proxy with SSL
# Configure Nginx with Let's Encrypt certificate
```

## Nginx Configuration for HTTPS

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    # SSL configuration (via Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css text/xml application/json application/javascript;
    gzip_min_length 1000;

    # Frontend
    location / {
        proxy_pass http://frontend:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API
    location /api {
        proxy_pass http://backend:3001/api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Rate limiting
        limit_req zone=api burst=100 nodelay;
    }

    # WebSocket
    location /socket.io {
        proxy_pass http://backend:3001/socket.io;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Health check
    location /health {
        proxy_pass http://backend:3001/health;
        access_log off;
    }
}

# Rate limiting zones
limit_req_zone $binary_remote_addr zone=api:10m rate=100r/m;
```

## Database Configuration for Production

### MongoDB Atlas (Recommended)

```bash
# Create MongoDB Atlas account and cluster
# Get connection string from Atlas console

# Update .env with connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/colab-hub?retryWrites=true&w=majority

# Test connection
docker-compose exec backend npm test
```

### Self-Managed MongoDB on VPS

```bash
# Install MongoDB on separate server
# Enable authentication
# Create user:
db.createUser({
  user: "colab-hub-user",
  pwd: "secure-password",
  roles: ["dbOwner"]
})

# Enable replica set for transaction support
# Update connection string in .env
MONGODB_URI=mongodb://colab-hub-user:password@mongodb-server:27017/colab-hub?authSource=admin&replicaSet=rs0
```

## Docker Image Registry

### Push to Docker Hub

```bash
# Log in
docker login

# Tag images
docker tag docker-full-stack_backend:latest yourname/colab-hub-backend:1.0.0
docker tag docker-full-stack_frontend:latest yourname/colab-hub-frontend:1.0.0

# Push
docker push yourname/colab-hub-backend:1.0.0
docker push yourname/colab-hub-frontend:1.0.0
```

### Push to Private Registry

```bash
# Tag for private registry
docker tag docker-full-stack_backend:latest registry.yourdomain.com/colab-hub-backend:1.0.0

# Push
docker push registry.yourdomain.com/colab-hub-backend:1.0.0
```

## Zero-Downtime Deployment

```bash
# 1. Build new images
docker-compose build

# 2. Push to registry
docker-compose push

# 3. Update service with rolling restart
docker service update \
  --image registry.yourdomain.com/colab-hub-backend:1.0.1 \
  colab-hub_backend

# 4. Monitor deployment
docker service ps colab-hub_backend

# 5. Verify new version
curl https://yourdomain.com/health
```

## Monitoring & Logging Setup

### ELK Stack Integration

```yaml
# Add to docker-compose.yml
elasticsearch:
  image: docker.elastic.co/elasticsearch/elasticsearch:8.0.0
  environment:
    - discovery.type=single-node

logstash:
  image: docker.elastic.co/logstash/logstash:8.0.0
  volumes:
    - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf

kibana:
  image: docker.elastic.co/kibana/kibana:8.0.0
  ports:
    - "5601:5601"
```

### Prometheus + Grafana

```yaml
# Add to docker-compose.yml
prometheus:
  image: prom/prometheus
  volumes:
    - ./prometheus.yml:/etc/prometheus/prometheus.yml

grafana:
  image: grafana/grafana
  ports:
    - "3000:3000"  # Change port to avoid conflict
```

## Scaling in Production

### Horizontal Scaling

```bash
# Scale backend to 5 instances
docker service scale colab-hub_backend=5

# Scale worker to 8 instances
docker service scale colab-hub_worker=8

# Monitor
docker stats
```

### Resource Allocation

```yaml
deploy:
  resources:
    limits:
      cpus: '2'
      memory: 2G
    reservations:
      cpus: '1'
      memory: 1G
```

## Backup & Disaster Recovery

### Automated Database Backup

```bash
#!/bin/bash
# backup-mongodb.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/mongodb"

mkdir -p $BACKUP_DIR

docker-compose exec mongo mongodump \
  --username admin \
  --password $MONGODB_ROOT_PASSWORD \
  --authenticationDatabase admin \
  --out $BACKUP_DIR/backup_$DATE

# Upload to S3
aws s3 cp $BACKUP_DIR/backup_$DATE s3://backup-bucket/mongodb/backup_$DATE --recursive

# Keep only last 30 days
find $BACKUP_DIR -type d -mtime +30 -exec rm -rf {} \;
```

### Restore from Backup

```bash
#!/bin/bash
# restore-mongodb.sh

docker-compose exec mongo mongorestore \
  --username admin \
  --password $MONGODB_ROOT_PASSWORD \
  --authenticationDatabase admin \
  /backup_restore_dir
```

## Security Hardening

### Update Packages Regularly

```bash
# Update base images
docker pull mongo:7.0
docker pull redis:7-alpine
docker pull node:18-alpine
docker pull nginx:alpine

# Rebuild and redeploy
docker-compose build --no-cache
docker-compose up -d
```

### Security Scanning

```bash
# Scan Docker images for vulnerabilities
trivy image yourdomain.com/colab-hub-backend:latest

# Scan configuration
trivy config docker-compose.yml
```

### Network Security

```bash
# Use only private networks
# Configure firewall rules
# Use VPN for SSH access
# Implement DDoS protection
```

## Performance Tuning

### MongoDB Optimization

```javascript
// Create indexes
db.users.createIndex({ email: 1 })
db.projects.createIndex({ owner: 1 })
db.activities.createIndex({ project: 1, timestamp: -1 })
```

### Redis Optimization

```conf
# redis.conf
maxmemory 512mb
maxmemory-policy allkeys-lru
```

### Node.js Optimization

```bash
# Enable clustering
NODE_CLUSTER=true npm start

# Increase file descriptors
ulimit -n 65536
```

## Troubleshooting Production Issues

### High Memory Usage

```bash
# Identify leaking container
docker stats | grep memory

# Check logs
docker-compose logs memory-heavy-service

# Restart service
docker-compose restart service-name
```

### Database Connection Issues

```bash
# Verify connection string
echo $MONGODB_URI

# Test connection manually
docker-compose exec backend \
  mongosh "$MONGODB_URI"

# Check network connectivity
docker-compose exec backend \
  ping mongodb-host
```

### SSL Certificate Issues

```bash
# Renew Let's Encrypt certificate
certbot renew --force-renewal

# Verify certificate
openssl x509 -in /etc/letsencrypt/live/yourdomain.com/fullchain.pem -text -noout
```

## Compliance & Security Standards

- [ ] GDPR compliance for user data
- [ ] HIPAA compliance (if required)
- [ ] PCI DSS for payment processing
- [ ] SOC 2 compliance
- [ ] Regular penetration testing
- [ ] Security audits

## Conclusion

This production deployment guide provides a foundation for deploying the application to production. Adapt these configurations based on your specific requirements, infrastructure, and compliance needs.

For more information, refer to:
- Docker documentation: https://docs.docker.com
- Kubernetes documentation: https://kubernetes.io/docs
- Security best practices: https://owasp.org
