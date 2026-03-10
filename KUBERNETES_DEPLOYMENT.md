# Kubernetes Deployment Guide

This guide explains how to deploy the Docker-full-stack project to Google Kubernetes Engine (GKE).

## Prerequisites

1. **Google Cloud Account** - [Create one here](https://cloud.google.com/)
2. **Google Cloud SDK** - [Install gcloud CLI](https://cloud.google.com/sdk/docs/install)
3. **kubectl** - [Install kubectl](https://kubernetes.io/docs/tasks/tools/)
4. **Docker** - For building and pushing images

## Setup Steps

### Step 1: Set Up Google Cloud Project

```bash
# Set your project ID
export PROJECT_ID="your-gcp-project-id"
export REGION="us-central1"
export CLUSTER_NAME="colab-hub-cluster"

# Configure gcloud
gcloud config set project $PROJECT_ID
gcloud auth login

# Enable required APIs
gcloud services enable container.googleapis.com
gcloud services enable containerregistry.googleapis.com
gcloud services enable compute.googleapis.com
```

### Step 2: Create GKE Cluster

```bash
# Create a GKE cluster (this takes 5-10 minutes)
gcloud container clusters create $CLUSTER_NAME \
  --zone $REGION-a \
  --num-nodes 3 \
  --machine-type n1-standard-2 \
  --enable-autoscaling \
  --min-nodes 2 \
  --max-nodes 10 \
  --enable-autorepair \
  --enable-autoupgrade \
  --enable-ip-alias \
  --enable-stackdriver-kubernetes

# Get cluster credentials
gcloud container clusters get-credentials $CLUSTER_NAME --zone $REGION-a
```

### Step 3: Build Docker Images

```bash
# Configure Docker authentication for GCR
gcloud auth configure-docker

# Build backend image
docker build -t gcr.io/$PROJECT_ID/colab-hub-backend:latest ./backend

# Build frontend image
docker build -t gcr.io/$PROJECT_ID/colab-hub-frontend:latest ./frontend

# Build worker image
docker build -t gcr.io/$PROJECT_ID/colab-hub-worker:latest ./worker

# Push images to GCR
docker push gcr.io/$PROJECT_ID/colab-hub-backend:latest
docker push gcr.io/$PROJECT_ID/colab-hub-frontend:latest
docker push gcr.io/$PROJECT_ID/colab-hub-worker:latest
```

### Step 4: Update Kubernetes Manifests

Edit the manifest files to replace placeholders:

```bash
# Update PROJECT_ID in deployment files
sed -i "s/PROJECT_ID/$PROJECT_ID/g" kubernetes-manifests/*.yaml

# Update domain name in ingress.yaml
# (Edit manually or use sed)
sed -i "s/colab-hub.example.com/your-domain.com/g" kubernetes-manifests/ingress.yaml

# Update secrets with real values
# Edit kubernetes-manifests/secret.yaml and add your:
# - JWT_SECRET (generate with: openssl rand -base64 32)
# - SMTP credentials
# - Database passwords
```

### Step 5: Deploy to GKE

```bash
# Apply all manifests
kubectl apply -f kubernetes-manifests/

# Verify deployment
kubectl get pods -n colab-hub
kubectl get svc -n colab-hub
kubectl get ingress -n colab-hub

# Watch pod status
kubectl get pods -n colab-hub --watch
```

### Step 6: Set Up Static IP (for production)

```bash
# Reserve a static IP address
gcloud compute addresses create colab-hub-ip --global

# Get the IP address
gcloud compute addresses describe colab-hub-ip --global --format='get(address)'

# Point your domain DNS to this IP
# (Add an A record in your DNS provider)
```

### Step 7: Configure SSL Certificate

```bash
# Update your domain in ingress.yaml
# GKE will automatically provision an SSL certificate via Google-managed certificates

# Check certificate status
kubectl describe managedcertificate colab-hub-cert -n colab-hub
```

## Useful Commands

```bash
# View all resources
kubectl get all -n colab-hub

# View pod logs
kubectl logs -n colab-hub deployment/backend

# Stream logs from a pod
kubectl logs -n colab-hub -f deployment/backend

# Port forward to local machine
kubectl port-forward -n colab-hub svc/backend 3001:3001

# Execute command in pod
kubectl exec -it -n colab-hub deployment/backend -- bash

# Scale deployment
kubectl scale deployment backend -n colab-hub --replicas=5

# View resource usage
kubectl top nodes
kubectl top pods -n colab-hub

# Delete resources
kubectl delete -f kubernetes-manifests/
```

## Monitoring & Logging

```bash
# View logs in Cloud Logging
gcloud logging read "resource.type=k8s_container AND resource.labels.namespace_name=colab-hub" \
  --limit=50 \
  --format=json

# Enable Cloud Monitoring
gcloud container clusters update $CLUSTER_NAME \
  --zone $REGION-a \
  --enable-cloud-logging \
  --enable-cloud-monitoring

# View metrics in Cloud Console
# Navigate to: GCP Console > Kubernetes Engine > Workloads
```

## Troubleshooting

### Pods not starting
```bash
# Check pod status
kubectl describe pod -n colab-hub <pod-name>

# View pod logs
kubectl logs -n colab-hub <pod-name>
```

### Image pull errors
```bash
# Verify image exists in GCR
gcloud container images list --project=$PROJECT_ID

# Verify credentials are correct
kubectl get secrets -n colab-hub
```

### Ingress not routing traffic
```bash
# Check ingress status
kubectl describe ingress colab-hub-ingress -n colab-hub

# Verify backend services
kubectl get svc -n colab-hub

# Test backend connectivity
kubectl port-forward -n colab-hub svc/backend 3001:3001
curl localhost:3001/health
```

### Database connection errors
```bash
# Verify MongoDB is running
kubectl get pods -n colab-hub -l app=mongodb

# Check MongoDB logs
kubectl logs -n colab-hub -l app=mongodb

# Verify connection string
kubectl get secret app-secrets -n colab-hub -o jsonpath='{.data.MONGODB_URI}' | base64 -d
```

## Cleanup

```bash
# Delete all Kubernetes resources
kubectl delete -f kubernetes-manifests/

# Delete namespace
kubectl delete namespace colab-hub

# Delete GKE cluster (WARNING: This deletes everything!)
gcloud container clusters delete $CLUSTER_NAME --zone $REGION-a

# Delete static IP
gcloud compute addresses delete colab-hub-ip --global

# Delete images from GCR
gcloud container images delete gcr.io/$PROJECT_ID/colab-hub-backend:latest
gcloud container images delete gcr.io/$PROJECT_ID/colab-hub-frontend:latest
gcloud container images delete gcr.io/$PROJECT_ID/colab-hub-worker:latest
```

## Cost Optimization

- Use **Preemptible VMs** for non-critical workloads (saves 70% on compute)
- Set appropriate resource requests/limits
- Use **Horizontal Pod Autoscaling** (already configured)
- Monitor resource usage regularly
- Delete unused resources

## Next Steps

1. **Set up CI/CD**: Automate image builds and deployments
2. **Configure monitoring**: Use Prometheus/Grafana
3. **Set up backups**: Regular MongoDB backups
4. **Load testing**: Test scalability
5. **Security hardening**: Network policies, RBAC, secrets encryption

---

For more information, refer to:
- [GKE Documentation](https://cloud.google.com/kubernetes-engine/docs)
- [Kubernetes Best Practices](https://kubernetes.io/docs/concepts/configuration/overview/)
- [GCP Best Practices](https://cloud.google.com/docs/best-practices)
