# Financial Ratio Analysis Backend

Backend FastAPI untuk analisis rasio keuangan menggunakan OCR dan AI.

## Fitur

- **OCR Processing**: Menggunakan Mistral AI untuk ekstraksi teks dari PDF
- **AI Analysis**: Menggunakan Google Gemini untuk analisis data keuangan
- **PDF Upload**: Endpoint untuk upload multiple file PDF
- **CSV Export**: Hasil analisis disimpan dalam format CSV
- **RESTful API**: API yang mudah digunakan dengan dokumentasi otomatis

## Teknologi

- **FastAPI**: Framework web modern dan cepat
- **Mistral AI**: OCR untuk ekstraksi teks dari PDF
- **Google Gemini**: AI untuk analisis dan ekstraksi data keuangan
- **Pandas**: Processing dan export data ke CSV
- **Uvicorn**: ASGI server untuk production

## Instalasi

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Setup environment variables:**
   - `MISTRAL_API_KEY`: API key untuk Mistral AI
   - `GEMINI_API_KEY`: API key untuk Google Gemini

## Menjalankan Server

### Development Mode
```bash
python run.py
```

### Production Mode
```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

## API Endpoints

### 1. Root
- **GET** `/` - Informasi API dan endpoints yang tersedia

### 2. Health Check
- **GET** `/health` - Status kesehatan API

### 3. Analisis Dokumen
- **POST** `/analyze` - Upload dan analisis file PDF
  - Body: `files` (List[UploadFile])
  - Response: JSON dengan hasil analisis

### 4. Hasil Analisis
- **GET** `/results` - List semua file hasil analisis
- **GET** `/results/{filename}` - Download file CSV hasil

### 5. Sample Data
- **GET** `/sample-data` - Data sample untuk testing

## Dokumentasi API

Setelah server berjalan, buka:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Struktur Folder

```
backend/
├── main.py                 # FastAPI server utama
├── financial_analyzer.py   # Logic analisis keuangan
├── run.py                  # Script untuk menjalankan server
├── requirements.txt        # Dependencies
├── README.md              # Dokumentasi ini
├── result/                # Folder hasil analisis (CSV)
└── temp_uploads/          # Folder temporary untuk upload
```

## Contoh Penggunaan

### Upload dan Analisis PDF
```bash
curl -X POST "http://localhost:8000/analyze" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "files=@laporan_keuangan.pdf"
```

### Download Hasil CSV
```bash
curl -X GET "http://localhost:8000/results/financial_analysis_result.csv" \
  --output hasil_analisis.csv
```

## Metrik Keuangan yang Dianalisis

1. Jumlah asset lancar
2. Jumlah kewajiban jangka panjang
3. Jumlah kewajiban jangka pendek
4. Utang jangka panjang yang jatuh tempo dalam setahun
5. Jumlah equitas
6. Piutang usaha
7. Persediaan
8. Hutang usaha
9. Biaya yang masih harus dibayar
10. Laba atau rugi usaha
11. Jumlah beban penyusutan
12. Beban pajak penghasilan
13. Bunga pinjaman (rupiah)
14. Pendapatan / penjualan / revenue / sales
15. HPP / COGS / harga pokok penjualan
16. Laba kotor / gross profit
17. Laba usaha / operating income
18. Laba sebelum pajak / profit before tax
19. Laba bersih / net profit

## Error Handling

- **400**: File tidak valid atau tidak ada file
- **404**: File hasil tidak ditemukan
- **500**: Error internal server

## Security Notes

- Dalam production, ganti `allow_origins=["*"]` dengan domain yang spesifik
- Gunakan environment variables untuk API keys
- Implementasikan rate limiting jika diperlukan
- Validasi file size dan tipe file

## Troubleshooting

### Error "No working Gemini model found"
- Pastikan API key Gemini valid
- Cek koneksi internet
- Coba model Gemini yang berbeda

### Error OCR
- Pastikan file PDF tidak corrupt
- Cek API key Mistral
- Pastikan file PDF berisi teks (bukan scan gambar)

### Memory Issues
- Kurangi jumlah file yang diupload sekaligus
- Pastikan file PDF tidak terlalu besar
- Monitor penggunaan memory server

