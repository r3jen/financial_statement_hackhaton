# 🔧 Google Cloud Run Deployment - Troubleshooting Guide

## 📋 Masalah yang Ditemui & Solusinya

### ❌ **Problem 1: NOT_FOUND Error pada gcloud run deploy**
```
ERROR: (gcloud.run.deploy) NOT_FOUND: Requested entity was not found.
```

**Root Cause**: 
- Service account default tidak dibuat otomatis
- gcloud CLI versi lama (412.0.0)
- Cloud Build service account issues

**✅ Solutions yang Berhasil**:

#### 1. Update gcloud CLI
```bash
gcloud components update
# Versi berubah dari 412.0.0 → 536.0.1
```

#### 2. Enable Required APIs
```bash
gcloud services enable compute.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable containerregistry.googleapis.com
```

#### 3. Create & Configure Service Accounts
```bash
# Buat service account untuk Cloud Build (jika diperlukan)
gcloud iam service-accounts create cloudbuild-sa \
    --display-name="Cloud Build Service Account"

# Berikan permissions
gcloud projects add-iam-policy-binding PROJECT_ID \
    --member=serviceAccount:cloudbuild-sa@PROJECT_ID.iam.gserviceaccount.com \
    --role=roles/cloudbuild.builds.builder

gcloud projects add-iam-policy-binding PROJECT_ID \
    --member=serviceAccount:cloudbuild-sa@PROJECT_ID.iam.gserviceaccount.com \
    --role=roles/storage.admin
```

#### 4. Configure Docker untuk GCR
```bash
gcloud auth configure-docker
```

### ❌ **Problem 2: Service Account Permission Error**
```
ERROR: Permission 'iam.serviceaccounts.actAs' denied on service account 
439108905793-compute@developer.gserviceaccount.com
```

**Root Cause**: Default compute service account tidak ada atau tidak memiliki permissions

**✅ Solution yang Berhasil**:

#### Gunakan Cloud Run Service Account yang Sudah Ada
```bash
# Cek service accounts yang tersedia
gcloud iam service-accounts list

# Gunakan cloud-run-service yang sudah ada
--service-account=cloud-run-service@PROJECT_ID.iam.gserviceaccount.com
```

### ❌ **Problem 3: Source Deploy Gagal**
**Root Cause**: Cloud Build dari source code sering gagal karena berbagai dependency issues

**✅ Solution yang Berhasil - Manual Docker Build**:

#### 1. Build Image Lokal
```bash
cd backend
docker build -t gcr.io/PROJECT_ID/service-name .
```

#### 2. Push ke Container Registry
```bash
docker push gcr.io/PROJECT_ID/service-name
```

#### 3. Deploy dari Image
```bash
gcloud run deploy service-name \
    --image gcr.io/PROJECT_ID/service-name:latest \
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

## 🚀 **WORKING DEPLOYMENT PROCESS**

### **Pre-requisites Checklist**
```bash
# 1. Pastikan gcloud CLI terbaru
gcloud version
# Jika versi < 500, run: gcloud components update

# 2. Pastikan Docker running
docker ps

# 3. Pastikan project dan region sudah set
gcloud config set project PROJECT_ID
gcloud config set run/region asia-southeast2

# 4. Pastikan APIs enabled
gcloud services enable compute.googleapis.com cloudbuild.googleapis.com run.googleapis.com containerregistry.googleapis.com

# 5. Configure Docker auth
gcloud auth configure-docker
```

### **Step-by-Step Deployment (TESTED & WORKING)**

#### **Backend Deployment**
```bash
cd backend

# 1. Build image
docker build -t gcr.io/PROJECT_ID/financial-ratio-backend .

# 2. Push image
docker push gcr.io/PROJECT_ID/financial-ratio-backend

# 3. Deploy to Cloud Run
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
    --set-env-vars "GEMINI_API_KEY=your-api-key"

# 4. Test deployment
curl https://service-url/health
```

#### **Frontend Deployment**
```bash
cd frontend

# 1. Update API URL untuk production
sed -i.bak "s|const API_BASE_URL = 'http://localhost:8000';|const API_BASE_URL = 'https://backend-url';|g" src/services/api.ts

# 2. Build image
docker build -t gcr.io/PROJECT_ID/financial-ratio-frontend .

# 3. Push image
docker push gcr.io/PROJECT_ID/financial-ratio-frontend

# 4. Deploy to Cloud Run
gcloud run deploy financial-ratio-frontend \
    --image gcr.io/PROJECT_ID/financial-ratio-frontend:latest \
    --platform managed \
    --region asia-southeast2 \
    --allow-unauthenticated \
    --port 8080 \
    --memory 1Gi \
    --cpu 1 \
    --service-account=cloud-run-service@PROJECT_ID.iam.gserviceaccount.com

# 5. Restore original API URL
mv src/services/api.ts.bak src/services/api.ts

# 6. Test frontend
curl -I https://frontend-url
```

## 🔧 **Dockerfile Configurations yang Berhasil**

### **Backend Dockerfile**
```dockerfile
FROM python:3.10-slim
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y gcc g++ && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .
RUN mkdir -p temp_uploads result

# Environment
ENV PYTHONPATH=/app
ENV PORT=8080
EXPOSE 8080

# Dynamic port binding
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port $PORT"]
```

### **Frontend Dockerfile**
```dockerfile
# Multi-stage build
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

# Production with nginx
FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
```

## ⚠️ **Common Pitfalls & How to Avoid**

### 1. **Service Account Issues**
```bash
# ❌ JANGAN gunakan default compute service account yang tidak ada
--service-account=439108905793-compute@developer.gserviceaccount.com

# ✅ GUNAKAN service account yang sudah ada
--service-account=cloud-run-service@PROJECT_ID.iam.gserviceaccount.com
```

### 2. **gcloud CLI Version**
```bash
# ❌ Versi lama menyebabkan compatibility issues
Google Cloud SDK 412.0.0

# ✅ Update ke versi terbaru
gcloud components update
# Target: 536.0.1+
```

### 3. **Source Deploy vs Manual Build**
```bash
# ❌ Source deploy sering gagal
gcloud run deploy --source .

# ✅ Manual Docker build lebih reliable
docker build + docker push + gcloud run deploy --image
```

### 4. **Port Configuration**
```dockerfile
# ❌ Hardcoded port
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]

# ✅ Dynamic port dari environment
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port $PORT"]
```

## 🔍 **Debugging Commands**

### Check Service Status
```bash
gcloud run services list
gcloud run services describe SERVICE_NAME --region REGION
```

### Check Logs
```bash
gcloud logs read "resource.type=cloud_run_revision AND resource.labels.service_name=SERVICE_NAME"
```

### Check Service Accounts
```bash
gcloud iam service-accounts list
gcloud projects get-iam-policy PROJECT_ID
```

### Check APIs
```bash
gcloud services list --enabled
```

## 📋 **Quick Deploy Checklist**

```bash
# Pre-flight checks
□ gcloud version >= 500
□ Docker is running
□ APIs enabled (compute, build, run, registry)
□ docker auth configured
□ Project & region set

# Backend deployment
□ cd backend
□ docker build -t gcr.io/PROJECT_ID/backend .
□ docker push gcr.io/PROJECT_ID/backend
□ gcloud run deploy with service-account=cloud-run-service@PROJECT_ID.iam.gserviceaccount.com
□ Test /health endpoint

# Frontend deployment  
□ cd frontend
□ Update API URL in api.ts
□ docker build -t gcr.io/PROJECT_ID/frontend .
□ docker push gcr.io/PROJECT_ID/frontend
□ gcloud run deploy with service-account=cloud-run-service@PROJECT_ID.iam.gserviceaccount.com
□ Restore original api.ts
□ Test frontend URL
```

## 🎯 **Success Indicators**

✅ **Backend Success**:
```bash
curl https://backend-url/health
# Response: {"status":"healthy","message":"API is running"}
```

✅ **Frontend Success**:
```bash
curl -I https://frontend-url
# Response: HTTP/2 200
```

✅ **AI Insights Success**:
```bash
curl -X POST https://backend-url/financial-insights -H "Content-Type: application/json" -d '{"analysis_data":[...]}'
# Response: {"success":true,"insights":{...}}
```

---

**💡 Key Takeaway**: Manual Docker build & push approach lebih reliable daripada source deploy untuk aplikasi complex dengan multiple dependencies.
