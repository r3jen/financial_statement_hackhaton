#!/bin/bash

# Financial Ratio Analysis - GCP Cloud Run Deployment Script
# Run this script to deploy both backend and frontend to Cloud Run

set -e

# Configuration - Update these values
PROJECT_ID="rezadss"
REGION="asia-southeast2"  # Jakarta region
BACKEND_SERVICE_NAME="financial-ratio-backend"
FRONTEND_SERVICE_NAME="financial-ratio-frontend"
GEMINI_API_KEY="AIzaSyD_XOizenuyw75O4Q5tuOWdEExtSz3hHUQ"

echo "🚀 Starting deployment to Google Cloud Run..."
echo "Project: $PROJECT_ID"
echo "Region: $REGION"

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ Google Cloud SDK not found. Please install it first:"
    echo "https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Check if Docker is running
if ! docker ps &> /dev/null; then
    echo "❌ Docker not running. Please start Docker first."
    exit 1
fi

# Check gcloud version
GCLOUD_VERSION=$(gcloud version --format="value(Google Cloud SDK)" | head -1)
echo "📋 gcloud version: $GCLOUD_VERSION"

# Set project
echo "📋 Setting GCP project..."
gcloud config set project $PROJECT_ID

# Enable required APIs
echo "🔧 Enabling required APIs..."
gcloud services enable compute.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable containerregistry.googleapis.com

# Configure Docker authentication
echo "🔧 Configuring Docker authentication..."
gcloud auth configure-docker

# Deploy Backend
echo "🔨 Building and deploying backend..."
cd backend

# Build and push Docker image manually (more reliable than source deploy)
echo "🏗️ Building Docker image..."
docker build -t gcr.io/$PROJECT_ID/$BACKEND_SERVICE_NAME .

echo "📤 Pushing Docker image..."
docker push gcr.io/$PROJECT_ID/$BACKEND_SERVICE_NAME

echo "🚀 Deploying to Cloud Run..."
gcloud run deploy $BACKEND_SERVICE_NAME \
    --image gcr.io/$PROJECT_ID/$BACKEND_SERVICE_NAME:latest \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --port 8080 \
    --memory 2Gi \
    --cpu 1 \
    --timeout 300 \
    --service-account=cloud-run-service@$PROJECT_ID.iam.gserviceaccount.com \
    --set-env-vars "GEMINI_API_KEY=$GEMINI_API_KEY"

# Get backend URL
BACKEND_URL=$(gcloud run services describe $BACKEND_SERVICE_NAME --region=$REGION --format="value(status.url)")
echo "✅ Backend deployed at: $BACKEND_URL"

cd ..

# Update frontend API base URL
echo "🔧 Updating frontend API URL..."
sed -i.bak "s|const API_BASE_URL = 'http://localhost:8000';|const API_BASE_URL = '$BACKEND_URL';|g" frontend/src/services/api.ts

# Deploy Frontend
echo "🔨 Building and deploying frontend..."
cd frontend

# Build and push Docker image manually (more reliable than source deploy)
echo "🏗️ Building Docker image..."
docker build -t gcr.io/$PROJECT_ID/$FRONTEND_SERVICE_NAME .

echo "📤 Pushing Docker image..."
docker push gcr.io/$PROJECT_ID/$FRONTEND_SERVICE_NAME

echo "🚀 Deploying to Cloud Run..."
gcloud run deploy $FRONTEND_SERVICE_NAME \
    --image gcr.io/$PROJECT_ID/$FRONTEND_SERVICE_NAME:latest \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --port 8080 \
    --memory 1Gi \
    --cpu 1 \
    --service-account=cloud-run-service@$PROJECT_ID.iam.gserviceaccount.com

# Get frontend URL
FRONTEND_URL=$(gcloud run services describe $FRONTEND_SERVICE_NAME --region=$REGION --format="value(status.url)")
echo "✅ Frontend deployed at: $FRONTEND_URL"

# Restore original API URL
echo "🔄 Restoring original API URL..."
mv src/services/api.ts.bak src/services/api.ts

cd ..

echo ""
echo "🎉 Deployment completed successfully!"
echo ""
echo "📱 Application URLs:"
echo "   Frontend: $FRONTEND_URL"
echo "   Backend:  $BACKEND_URL"
echo ""
echo "🔒 Security Notes:"
echo "   - Both services are publicly accessible"
echo "   - Consider adding authentication for production use"
echo "   - API keys are set as environment variables"
echo ""
echo "💡 Next Steps:"
echo "   1. Test the deployed application"
echo "   2. Set up custom domain (optional)"
echo "   3. Configure CDN (optional)"
echo "   4. Set up monitoring and logging"
