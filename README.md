# Financial Ratio Demo

Aplikasi analisis rasio keuangan menggunakan AI untuk menganalisis dokumen keuangan PDF dan CSV.

## 🦙 AI Model: GroqCloud Llama 70B

Aplikasi ini menggunakan **GroqCloud Llama 70B** untuk analisis keuangan yang powerful dan cepat.

## 🚀 Features

- **PDF Analysis** - Upload dokumen keuangan PDF untuk dianalisis
- **CSV Analysis** - Analisis data keuangan dari file CSV
- **Financial Ratios** - Kalkulasi rasio keuangan otomatis
- **AI Insights** - Analisis mendalam dengan AI
- **Working Capital Cycle** - Analisis siklus modal kerja
- **Real-time Dashboard** - Dashboard interaktif dengan charts

## 📋 Quick Start

### 1. Setup Environment
```bash
# Copy environment template
cp env_example.txt .env

# Edit .env dengan API keys Anda
nano .env
```

### 2. Install Dependencies
```bash
# Backend
cd backend
pip install -r requirements.txt

# Frontend
cd frontend
npm install
```

### 3. Run Application
```bash
# Backend (Terminal 1)
cd backend
python main.py

# Frontend (Terminal 2)
cd frontend
npm start
```

## 🔧 Configuration

### Required API Keys
- **Mistral AI** - untuk OCR dari PDF
- **GroqCloud** - untuk analisis dengan Llama 70B

### Environment Variables
```bash
MISTRAL_API_KEY=your_mistral_key
GROQ_API_KEY=your_groq_key
PORT=8000
```

## 📊 Supported File Types

- **PDF** - Laporan keuangan, neraca, laba rugi
- **CSV** - Data keuangan dalam format spreadsheet

## 🎯 Use Cases

- Analisis kesehatan keuangan perusahaan
- Kalkulasi rasio likuiditas, profitabilitas, leverage
- Analisis trend keuangan multi-tahun
- Working capital cycle analysis
- AI-powered financial insights

## 🛠️ Tech Stack

- **Backend**: FastAPI + Python
- **Frontend**: React + TypeScript
- **AI Model**: GroqCloud Llama 70B
- **OCR**: Mistral AI
- **Deployment**: Google Cloud Run

## 📁 Project Structure

```
financial_ratio_demo/
├── backend/           # FastAPI backend
│   ├── main.py       # API endpoints
│   ├── financial_analyzer.py      # PDF analysis
│   ├── financial_analysis.py      # CSV analysis
│   └── financial_health_advisor.py # AI insights
├── frontend/         # React frontend
│   ├── src/
│   │   ├── components/    # UI components
│   │   └── pages/        # Page components
│   └── public/           # Static files
└── .env               # Environment variables
```

## 🔐 Security

- API keys menggunakan environment variables
- File .env di-ignore oleh Git
- Konfigurasi aman untuk deployment

## 📝 API Endpoints

- `POST /analyze` - Upload dan analisis PDF
- `POST /analyze-csv` - Analisis file CSV
- `GET /results` - List file hasil
- `POST /financial-insights` - Generate AI insights

## 🚀 Deployment

Aplikasi siap untuk deployment di Google Cloud Run dengan konfigurasi yang sudah ada.