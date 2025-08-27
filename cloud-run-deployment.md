# Google Cloud Run Deployment Guide

## 📋 Prerequisites

1. **Google Cloud Project**
   - Create/select a GCP project
   - Enable billing for the project

2. **Google Cloud SDK**
   ```bash
   # Install gcloud CLI
   curl https://sdk.cloud.google.com | bash
   exec -l $SHELL
   gcloud init
   ```

3. **Docker** (optional - Cloud Build will handle this)

## 🚀 Quick Deployment

### Option 1: Automated Script
```bash
# Update project configuration in deploy.sh
./deploy.sh
```

### Option 2: Manual Deployment

#### Step 1: Setup GCP
```bash
# Set your project ID
export PROJECT_ID="your-project-id"
gcloud config set project $PROJECT_ID

# Enable APIs
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
```

#### Step 2: Deploy Backend
```bash
cd backend

gcloud run deploy financial-ratio-backend \
    --source . \
    --platform managed \
    --region asia-southeast2 \
    --allow-unauthenticated \
    --port 8080 \
    --memory 2Gi \
    --cpu 1 \
    --set-env-vars "GEMINI_API_KEY=your-api-key"
```

#### Step 3: Deploy Frontend
```bash
cd ../frontend

# Update API_BASE_URL in src/services/api.ts to backend URL
# Then deploy:

gcloud run deploy financial-ratio-frontend \
    --source . \
    --platform managed \
    --region asia-southeast2 \
    --allow-unauthenticated \
    --port 8080 \
    --memory 1Gi
```

## ⚙️ Configuration Details

### Backend Configuration
- **Memory**: 2GB (for AI processing)
- **CPU**: 1 vCPU
- **Timeout**: 300 seconds (for Gemini API calls)
- **Port**: 8080 (Cloud Run standard)

### Frontend Configuration  
- **Memory**: 1GB (static files)
- **CPU**: 1 vCPU
- **Nginx**: Serves React build
- **Port**: 8080

### Environment Variables
```bash
# Backend
GEMINI_API_KEY=your-gemini-api-key
PORT=8080
```

## 🔒 Security Considerations

### Production Setup
1. **Authentication**
   ```bash
   # Remove --allow-unauthenticated
   # Add IAM roles for access control
   gcloud run services add-iam-policy-binding financial-ratio-backend \
       --member="user:email@domain.com" \
       --role="roles/run.invoker"
   ```

2. **Environment Variables**
   ```bash
   # Use Secret Manager for sensitive data
   gcloud secrets create gemini-api-key --data-file=api-key.txt
   
   # Reference in Cloud Run
   --set-env-vars="GEMINI_API_KEY=$(gcloud secrets versions access latest --secret=gemini-api-key)"
   ```

3. **CORS Configuration**
   - Update CORS origins in main.py to match frontend domain
   - Remove wildcard (*) origins

## 📊 Monitoring & Logging

### Cloud Logging
```bash
# View logs
gcloud logs read "resource.type=cloud_run_revision AND resource.labels.service_name=financial-ratio-backend"
```

### Cloud Monitoring
- CPU utilization
- Memory usage
- Request latency
- Error rates

## 💰 Cost Optimization

### Backend
- **Request-based pricing**: Pay per request
- **Memory optimization**: Adjust based on usage
- **CPU allocation**: Scale based on load

### Frontend
- **CDN**: Use Cloud CDN for global distribution
- **Caching**: Configure proper cache headers

## 🔧 Custom Domain (Optional)

```bash
# Map custom domain
gcloud run domain-mappings create \
    --service financial-ratio-frontend \
    --domain your-domain.com \
    --region asia-southeast2
```

## 🚨 Troubleshooting

### Common Issues

1. **Build Failures**
   ```bash
   # Check build logs
   gcloud builds log BUILD_ID
   ```

2. **Memory Issues**
   ```bash
   # Increase memory allocation
   gcloud run services update financial-ratio-backend \
       --memory 4Gi
   ```

3. **Timeout Issues**
   ```bash
   # Increase timeout
   gcloud run services update financial-ratio-backend \
       --timeout 600
   ```

## 📱 Final URLs

After deployment, you'll get:
- **Frontend**: `https://financial-ratio-frontend-xxx-uc.a.run.app`
- **Backend**: `https://financial-ratio-backend-xxx-uc.a.run.app`

## 🔄 CI/CD Setup (Advanced)

### GitHub Actions
```yaml
# .github/workflows/deploy.yml
name: Deploy to Cloud Run
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: google-github-actions/setup-gcloud@v0
        with:
          service_account_key: ${{ secrets.GCP_SA_KEY }}
          project_id: ${{ secrets.GCP_PROJECT_ID }}
      - run: ./deploy.sh
```
