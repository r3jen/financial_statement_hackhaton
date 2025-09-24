# Migrasi dari Gemini ke GroqCloud Llama 70B

## Perubahan yang Dilakukan

### 1. File yang Diupdate
- `financial_analyzer.py` - Mengganti model Gemini dengan GroqCloud Llama 70B
- `financial_health_advisor.py` - Mengganti model Gemini dengan GroqCloud Llama 70B  
- `requirements.txt` - Menghapus google-generativeai dan menambahkan groq
- `main.py` - Update metadata untuk menggunakan GroqCloud Llama 70B

### 2. Konfigurasi API
- Model: `llama3-70b-8192` (Llama 70B dari GroqCloud)
- API URL: `https://api.groq.com/openai/v1/chat/completions`
- Menggunakan format OpenAI-compatible API

### 3. Setup yang Diperlukan

#### Langkah 1: Dapatkan API Key GroqCloud
1. Kunjungi [GroqCloud Console](https://console.groq.com/)
2. Buat akun jika belum memiliki
3. Buat API key baru di tab "API Keys"
4. Simpan API key untuk konfigurasi

#### Langkah 2: Setup Environment Variables
Buat file `.env` di folder `backend/` dengan isi:
```bash
MISTRAL_API_KEY=your_mistral_api_key_here
GROQ_API_KEY=your_groq_api_key_here
PORT=8000
```

#### Langkah 3: Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

#### Langkah 4: Test Koneksi
Jalankan aplikasi dan test endpoint untuk memastikan koneksi berfungsi:
```bash
python main.py
```

### 4. Perbedaan Implementasi

#### Gemini (Sebelumnya)
```python
import google.generativeai as genai
model = genai.GenerativeModel(model_name="gemini-2.5-pro")
response = model.generate_content(prompt)
```

#### GroqCloud Llama 70B (Sekarang)
```python
import requests
headers = {'Authorization': f'Bearer {GROQ_API_KEY}'}
data = {'model': 'llama3-70b-8192', 'messages': [...]}
response = requests.post(GROQ_API_URL, headers=headers, json=data)
```

### 5. Keuntungan Migrasi
- **Performance**: GroqCloud memberikan kecepatan inference yang lebih tinggi
- **Cost**: Biasanya lebih ekonomis dibandingkan Gemini
- **Model**: Llama 70B adalah model open-source yang powerful
- **Compatibility**: Menggunakan format OpenAI API yang familiar

### 6. Troubleshooting

#### Error: "GroqCloud connection failed"
- Pastikan API key valid dan aktif
- Cek koneksi internet
- Pastikan model `llama3-70b-8192` tersedia

#### Error: "Invalid response format"
- Model mungkin sedang maintenance
- Coba lagi dalam beberapa menit
- Cek status GroqCloud di console

### 7. Monitoring
- Log akan menampilkan "✅ GroqCloud Llama 70B ready" jika koneksi berhasil
- Error akan ditampilkan dengan prefix "⚠️ GroqCloud"
- Response time dapat dipantau di console logs

## Catatan Penting
- Pastikan API key GroqCloud tidak di-commit ke repository
- Gunakan environment variables untuk keamanan
- Test semua endpoint setelah migrasi
- Backup konfigurasi lama jika diperlukan rollback
