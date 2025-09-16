# 🚀 Quick Deploy Reference - Google Cloud Run

## 📋 Pre-Deployment Checklist

```bash
# 1. Versi gcloud minimal 500+
gcloud version

# 2. Docker running
docker ps

# 3. Update gcloud jika perlu
gcloud components update

# 4. Set project
gcloud config set project YOUR_PROJECT_ID
```

## 🔧 Setup Commands (Run Once)

```bash
# Enable APIs
gcloud services enable compute.googleapis.com cloudbuild.googleapis.com run.googleapis.com containerregistry.googleapis.com

# Configure Docker auth
gcloud auth configure-docker
```

## 🚀 Deployment Commands (Working Method)

### Backend
```bash
cd backend
docker build -t gcr.io/PROJECT_ID/financial-ratio-backend .
docker push gcr.io/PROJECT_ID/financial-ratio-backend

gcloud run deploy financial-ratio-backend \
    --image gcr.io/PROJECT_ID/financial-ratio-backend:latest \
    --platform managed \
    --region asia-southeast2 \
    --allow-unauthenticated \
    --port 8080 \
    --memory 2Gi \
    --cpu 1 \
    --timeout 300 \
    --service-account=cloud-run-service@PROJECT_ID.iam.gserviceaccount.com \
    --set-env-vars "GEMINI_API_KEY=your-key"
```

### Frontend
```bash
cd frontend

# Update API URL
sed -i.bak "s|const API_BASE_URL = 'http://localhost:8000';|const API_BASE_URL = 'https://backend-url';|g" src/services/api.ts

docker build -t gcr.io/PROJECT_ID/financial-ratio-frontend .
docker push gcr.io/PROJECT_ID/financial-ratio-frontend

gcloud run deploy financial-ratio-frontend \
    --image gcr.io/PROJECT_ID/financial-ratio-frontend:latest \
    --platform managed \
    --region asia-southeast2 \
    --allow-unauthenticated \
    --port 8080 \
    --memory 1Gi \
    --cpu 1 \
    --service-account=cloud-run-service@PROJECT_ID.iam.gserviceaccount.com

# Restore original
mv src/services/api.ts.bak src/services/api.ts
```

## ⚡ Automated Script
```bash
# Update PROJECT_ID in deploy.sh
./deploy.sh
```

## 🔍 Key Solutions for Common Errors

### ❌ NOT_FOUND Error
```bash
# Solution: Use existing service account
--service-account=cloud-run-service@PROJECT_ID.iam.gserviceaccount.com
```

### ❌ Permission Denied
```bash
# Solution: Manual Docker build instead of source deploy
docker build + docker push + gcloud run deploy --image
```

### ❌ Old gcloud CLI
```bash
# Solution: Update to latest
gcloud components update
```

## ✅ Success Verification
```bash
# Backend test
curl https://backend-url/health

# Frontend test  
curl -I https://frontend-url

# AI test
curl -X POST https://backend-url/financial-insights -H "Content-Type: application/json" -d '{"analysis_data":[{"FINANCIAL HIGHLIGHT":"Sales","Dec-2021":"100000","Dec-2022":"120000"}]}'
```

---
**💡 Key**: Manual Docker build approach + cloud-run-service service account = Reliable deployment
