# Backend - Financial Ratio Demo

Backend API untuk aplikasi analisis rasio keuangan menggunakan GroqCloud Llama 70B.

## 🦙 AI Models

- **GroqCloud Llama 70B** - Analisis keuangan dan insights
- **Mistral AI** - OCR untuk ekstraksi teks dari PDF

## 📋 Setup

### 1. Environment Variables
```bash
# Copy template
cp env_example.txt .env

# Edit dengan API keys Anda
MISTRAL_API_KEY=your_mistral_key
GROQ_API_KEY=your_groq_key
PORT=8000
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Run Server
```bash
python main.py
```

## 🔧 API Endpoints

### PDF Analysis
```bash
POST /analyze
# Upload PDF files untuk analisis
```

### CSV Analysis
```bash
POST /analyze-csv
# Analisis file CSV yang tersedia
```

### Financial Insights
```bash
POST /financial-insights
# Generate AI insights dari data keuangan
```

### Results
```bash
GET /results
# List semua file hasil analisis
```

## 📊 Features

- **PDF OCR** - Ekstraksi data dari dokumen keuangan
- **Financial Ratios** - Kalkulasi rasio likuiditas, profitabilitas
- **AI Insights** - Analisis mendalam dengan Llama 70B
- **Working Capital Cycle** - Analisis siklus modal kerja
- **Multi-year Analysis** - Analisis trend keuangan

## 🛠️ Core Files

- `main.py` - FastAPI application dan endpoints
- `financial_analyzer.py` - PDF analysis dengan OCR + AI
- `financial_analysis.py` - CSV analysis dan kalkulasi rasio
- `financial_health_advisor.py` - AI insights dengan Llama 70B

## 🔐 Security

- API keys menggunakan environment variables
- File .env di-ignore oleh Git
- Konfigurasi aman untuk production