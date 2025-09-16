import os, re, json, time, base64
import pandas as pd
from mistralai import Mistral
import google.generativeai as genai

# ===================== CONFIG =====================
# >> Pakai ENV VAR untuk keamanan <<
# MISTRAL_API_KEY = os.getenv("MISTRAL_API_KEY") or "REPLACE_ME"
# GEMINI_API_KEY  = os.getenv("GEMINI_API_KEY") or "REPLACE_ME"

MISTRAL_API_KEY = "o2wEYMTlgPGsG7QsXmkiqOf190i1uZY6"
GEMINI_API_KEY = "AIzaSyD_XOizenuyw75O4Q5tuOWdEExtSz3hHUQ"

genai.configure(api_key=GEMINI_API_KEY)

# Model Gemini yang ingin dicoba (urutkan dari yang kamu suka duluan)
GEMINI_CANDIDATES = [
    "gemini-2.5-pro",
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-pro",
    "gemini-1.5-flash",
]

GEN_CFG = {
    "temperature": 0,
    "top_p": 0.95,
    "top_k": 40,
    "max_output_tokens": 8192,
}

# ===================== HELPERS =====================
def get_gemini_model():
    for m in GEMINI_CANDIDATES:
        try:
            model = genai.GenerativeModel(model_name=m, generation_config=GEN_CFG)
            r = model.generate_content("Respond only with: OK")
            if hasattr(r, "text") and r.text.strip().upper().startswith("OK"):
                print(f"✅ Gemini ready: {m}")
                return model
        except Exception as e:
            print(f"⚠️ Gemini {m} fail: {e}")
    raise RuntimeError("No working Gemini model found")

def encode_pdf_to_base64(file_path: str) -> str:
    with open(file_path, "rb") as f:
        b = f.read()
    return "data:application/pdf;base64," + base64.b64encode(b).decode("utf-8")

def run_mistral_ocr_single(path: str) -> str:
    if not os.path.exists(path):
        print(f"⚠️ Not found: {path}")
        return ""
    client = Mistral(api_key=MISTRAL_API_KEY)
    encoded = encode_pdf_to_base64(path)
    print(f"🔍 OCR: {os.path.basename(path)}")
    resp = client.ocr.process(
        model="mistral-ocr-latest",
        document={"type": "document_url", "document_url": encoded},
        include_image_base64=False
    )
    pages = [p.markdown for p in resp.pages]
    return f"## File: {os.path.basename(path)}\n\n" + "\n\n".join(pages)

def build_prompt_for_values(ocr_text: str) -> str:
    # Tidak menyisipkan contoh JSON dalam prompt untuk mengurangi panjang & risiko 504.
    return f"""
PERAN
Kamu adalah asisten ekstraksi laporan keuangan. Tugasmu:
1) Mengambil semua nilai numerik aktual dari laporan keuangan untuk setiap tahun yang tercantum (bisa lebih dari 2 tahun).
2) Kembalikan hasil dalam JSON, dikelompokkan per tahun.
3) Jika skala "jutaan/millions" → ×1,000,000; "miliar/billions" → ×1,000,000,000.

TEKS SUMBER (OCR):
{ocr_text}

ATURAN
- Bahasa Indonesia/Inggris.
- Ambil angka dari tabel neraca & laba rugi untuk SEMUA tahun yang tersedia (bukan hanya 2 tahun).
- Normalisasi angka sesuai skala. Kembalikan angka tanpa pemisah ribuan/simbol/satuan.
- Jika tidak ditemukan/meragukan, isi 0.
- Jangan sertakan teks lain selain JSON final.

DAFTAR METRIK
1) jumlah asset lancar
2) jumlah kewajiban jangka panjang
3) jumlah kewajiban jangka pendek
4) utang jangka panjang yang jatuh tempo dalam setahun
5) jumlah equitas
6) piutang usaha
7) persediaan
8) hutang usaha
9) biaya yang masih harus dibayar
10) laba atau rugi usaha
11) jumlah beban penyusutan
12) beban pajak penghasilan
13) bunga pinjaman (rupiah)
14) pendapatan / penjualan / revenue / sales
15) HPP / COGS / harga pokok penjualan
16) laba kotor / gross profit
17) laba usaha / operating income
18) laba sebelum pajak / profit before tax
19) laba bersih / net profit

FORMAT KELUARAN (JSON SAJA):
[
  {{
    "tahun": 2022,
    "data": [
      {{ "name": "jumlah asset lancar", "value": 0 }},
      {{ "name": "jumlah kewajiban jangka pendek", "value": 0 }}
    ]
  }},
  {{
    "tahun": 2021,
    "data": [
      {{ "name": "jumlah asset lancar", "value": 0 }}
    ]
  }},
    {{
    "tahun": 2020,
    "data": [
      {{ "name": "jumlah asset lancar", "value": 0 }}
    ]
  }}
]
""".strip()

def clean_json_text(text: str) -> str:
    """Buang ```json fences, ambil blok JSON utama (array/objek) paling besar."""
    s = text.strip()
    s = s.removeprefix("```json").removesuffix("```").strip()
    # Coba deteksi array
    if "[" in s and "]" in s:
        start = s.find("[")
        end = s.rfind("]")
        return s[start:end+1]
    # Fallback objek
    if "{" in s and "}" in s:
        start = s.find("{")
        end = s.rfind("}")
        return s[start:end+1]
    return s  # biar error jelas saat loads

def analyze_single_file(model, path: str, retry=2, sleep_s=2):
    """OCR → prompt → Gemini → parse JSON → return list[dict] of {{tahun, data:[...]}}"""
    ocr_text = run_mistral_ocr_single(path)
    if not ocr_text:
        return []

    # Kurangi risiko context berlebih (opsional hard cap)
    if len(ocr_text) > 700_000:
        ocr_text = ocr_text[:700_000] + "\n[...TRUNCATED...]"

    prompt = build_prompt_for_values(ocr_text)
    for i in range(retry):
        try:
            r = model.generate_content(prompt)
            if not hasattr(r, "text") or not r.text:
                raise RuntimeError("Empty response from Gemini")
            cleaned = clean_json_text(r.text)
            data = json.loads(cleaned)
            if isinstance(data, dict):
                data = [data]  # normalisasi ke list
            # Validasi bentuk
            for entry in data:
                assert "tahun" in entry and "data" in entry
            return data
        except Exception as e:
            print(f"⚠️ Gemini parse fail ({os.path.basename(path)}), attempt {i+1}: {e}")
            time.sleep(sleep_s)
    return []

def flatten_results(list_of_year_blocks):
    """Input: list of {'tahun': int, 'data': [ {'name':..,'value':..}, ... ]} → records flat"""
    rows = []
    for blk in list_of_year_blocks:
        tahun = blk.get("tahun")
        for item in blk.get("data", []):
            rows.append({"tahun": tahun, "name": item.get("name"), "value": item.get("value")})
    return rows

def deduplicate(records, prefer_nonzero=True):
    """Hilangkan duplikasi (tahun,name). Jika prefer_nonzero, pilih nilai non-zero; jika tie → ambil yang terakhir."""
    key_map = {}
    for r in records:
        k = (r["tahun"], r["name"])
        if k not in key_map:
            key_map[k] = r
        else:
            if prefer_nonzero:
                old_v = key_map[k]["value"]
                new_v = r["value"]
                # pilih yang nonzero; kalau dua2 nonzero -> pakai yang terbaru (r)
                if (old_v == 0 and new_v != 0) or (old_v != 0 and new_v != 0):
                    key_map[k] = r
            else:
                key_map[k] = r  # override biasa
    return list(key_map.values())

def analyze_pdf_files(pdf_files: list, output_dir: str = "result"):
    """Fungsi utama untuk menganalisis file PDF dan menyimpan hasil ke CSV"""
    model = get_gemini_model()
    
    all_year_blocks = []
    for fp in pdf_files:
        print(f"\n=== Processing: {fp} ===")
        blocks = analyze_single_file(model, fp, retry=3, sleep_s=3)
        if blocks:
            all_year_blocks.extend(blocks)
        else:
            print(f"⚠️ No JSON extracted from {os.path.basename(fp)}")

    flat_records = flatten_results(all_year_blocks)
    flat_records = deduplicate(flat_records, prefer_nonzero=True)

    df = pd.DataFrame(flat_records)
    
    # Buat folder output jika belum ada
    os.makedirs(output_dir, exist_ok=True)
    
    # Buat pivot table dengan tahun sebagai column (format utama)
    try:
        df_pivot = df.pivot(index="name", columns="tahun", values="value").reset_index()
        
        # Rename columns untuk clarity
        df_pivot.columns.name = None  # Hapus nama index columns
        
        # Print sample pivot table
        print("\n📊 Pivot Table Preview (Main Output):")
        print(df_pivot.head())
        
        # Print info
        print(f"\n📊 Pivot table created with {len(df_pivot)} metrics across {len(df_pivot.columns)-1} years")
        
        # Tidak simpan CSV otomatis, user akan pilih kapan mau save
        
    except Exception as e:
        print(f"⚠️ Failed to create pivot table: {e}")
        df_pivot = None
        print("⚠️ Pivot table creation failed, returning long format data")
    
    return df_pivot if df_pivot is not None else df, df_pivot

if __name__ == "__main__":
    # Contoh penggunaan
    pdf_files = [
        "2. LR INHOUSE 2023- PT Pohon Mas Raya.pdf",
        "2. NERACA INHOUSE 2023 - PT Pohon Mas Raya.pdf",
        "3. Lk Audited 2021 2022 - PT Pohon Mas Raya.pdf"
    ]
    
    try:
        result_df, pivot_df = analyze_pdf_files(pdf_files)
        
        if pivot_df is not None:
            print(f"\n📊 Analysis completed! Pivot table created with {len(pivot_df)} metrics across {len(pivot_df.columns)-1} years")
            print("\n📊 Pivot Table Preview (Main Output):")
            print(pivot_df.head())
        else:
            print(f"\n📊 Analysis completed! Long format with {len(result_df)} records")
            print("\nFirst few records (long format):")
            print(result_df.head())
            
    except Exception as e:
        print(f"❌ Error during analysis: {e}")

