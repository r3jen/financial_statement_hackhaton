from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import os
import shutil
import tempfile
from typing import List
import pandas as pd
from financial_analyzer import analyze_pdf_files
from financial_analysis import analyze_csv_file
from financial_health_advisor import FinancialHealthAdvisor

app = FastAPI(
    title="Financial Ratio Analysis API",
    description="API untuk analisis rasio keuangan menggunakan OCR dan AI",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Dalam production, ganti dengan domain yang spesifik
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Folder untuk menyimpan file PDF sementara
UPLOAD_DIR = "temp_uploads"
RESULT_DIR = "result"

# Buat folder jika belum ada
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(RESULT_DIR, exist_ok=True)

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Financial Ratio Analysis API",
        "version": "1.0.0",
        "endpoints": {
            "analyze": "/analyze - Upload dan analisis PDF",
            "analyze_csv": "/analyze-csv - Analisis file CSV yang tersedia",
            "analyze_csv_by_filename": "/analyze-csv/{filename} - Analisis CSV berdasarkan nama file",
            "results": "/results - List semua file hasil",
            "download": "/results/{filename} - Download file hasil",
            "save": "/save-analysis - Simpan hasil analisis",
            "sample": "/sample-data - Sample data untuk testing",
            "health": "/health - Health check"
        },
        "description": {
            "csv_analysis": "Endpoint baru untuk analisis finansial dari CSV dengan Financial Summary, Ratios, dan WI Cycle",
            "supported_files": "File CSV di folder result: karawang.csv, pohon_raya_audited.csv, pohon_raya_audited copy.csv"
        }
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "message": "API is running"}

@app.post("/analyze")
async def analyze_financial_documents(files: List[UploadFile] = File(...)):
    """
    Analisis dokumen keuangan (PDF) menggunakan OCR dan AI
    
    Args:
        files: List file PDF yang akan dianalisis
        
    Returns:
        JSON dengan hasil analisis dan path file CSV
    """
    try:
        # Validasi file
        if not files:
            raise HTTPException(status_code=400, detail="Tidak ada file yang diupload")
        
        # Validasi tipe file
        for file in files:
            if not file.filename.lower().endswith('.pdf'):
                raise HTTPException(
                    status_code=400, 
                    detail=f"File {file.filename} bukan PDF"
                )
        
        # Simpan file sementara
        temp_files = []
        for file in files:
            temp_path = os.path.join(UPLOAD_DIR, file.filename)
            with open(temp_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            temp_files.append(temp_path)
        
        # Analisis file
        print(f"🔍 Starting analysis of {len(temp_files)} files...")
        result_df, pivot_df = analyze_pdf_files(temp_files, RESULT_DIR)
        
        # Cleanup file sementara
        for temp_file in temp_files:
            if os.path.exists(temp_file):
                os.remove(temp_file)
        
        # Path file CSV hasil
        csv_path = os.path.join(RESULT_DIR, "financial_analysis_result.csv")
        
        # Sample data untuk response (prioritaskan pivot data)
        sample_data = []
        years_analyzed = []
        
        if pivot_df is not None:
            # Gunakan pivot data sebagai sample
            sample_data = pivot_df.head(10).to_dict('records')
            # Extract years dari column names (exclude 'name' column)
            years_analyzed = [col for col in pivot_df.columns if col != 'name']
        else:
            # Fallback ke long format
            sample_data = result_df.head(10).to_dict('records')
            years_analyzed = sorted(result_df['tahun'].unique().tolist()) if not result_df.empty else []
        
        return {
            "success": True,
            "message": f"Analisis selesai! {'Pivot table' if pivot_df is not None else 'Long format'} dibuat",
            "records_count": len(pivot_df) if pivot_df is not None else len(result_df),
            "sample_data": sample_data,
            "pivot_data": sample_data,  # Selalu gunakan pivot format jika tersedia
            "years_analyzed": years_analyzed,
            "is_pivot_format": pivot_df is not None,
            "raw_data": result_df.to_dict('records') if not result_df.empty else [],
            "pivot_dataframe": pivot_df.to_dict('records') if pivot_df is not None else []
        }
        
    except Exception as e:
        # Cleanup jika ada error
        for temp_file in temp_files:
            if os.path.exists(temp_file):
                os.remove(temp_file)
        
        raise HTTPException(status_code=500, detail=f"Error during analysis: {str(e)}")

@app.get("/results")
async def list_results():
    """List semua file hasil analisis"""
    try:
        files = []
        if os.path.exists(RESULT_DIR):
            for file in os.listdir(RESULT_DIR):
                if file.endswith('.csv'):
                    file_path = os.path.join(RESULT_DIR, file)
                    file_size = os.path.getsize(file_path)
                    files.append({
                        "filename": file,
                        "size_bytes": file_size,
                        "size_mb": round(file_size / (1024 * 1024), 2),
                        "download_url": f"/results/{file}"
                    })
        
        return {
            "available_files": files,
            "total_files": len(files)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listing results: {str(e)}")

@app.get("/results/{filename}")
async def download_result(filename: str):
    """Download file hasil analisis"""
    try:
        file_path = os.path.join(RESULT_DIR, filename)
        if not os.path.exists(file_path):
            raise HTTPException(status_code=404, detail="File tidak ditemukan")
        
        return FileResponse(
            path=file_path,
            filename=filename,
            media_type='text/csv'
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error downloading file: {str(e)}")

@app.post("/save-analysis")
async def save_analysis_result(request: dict):
    """Save analysis result to CSV with custom filename"""
    try:
        data = request.get("data", [])
        filename = request.get("filename", "financial_analysis")
        format_type = request.get("format", "pivot")  # "pivot" or "long"
        
        if not data:
            raise HTTPException(status_code=400, detail="Data tidak boleh kosong")
        
        # Buat folder result jika belum ada
        os.makedirs(RESULT_DIR, exist_ok=True)
        
        # Pastikan filename valid
        filename = filename.replace(" ", "_").replace("/", "_").replace("\\", "_")
        if not filename.endswith('.csv'):
            filename += '.csv'
        
        # Path file
        file_path = os.path.join(RESULT_DIR, filename)
        
        # Convert data ke DataFrame dan save
        df = pd.DataFrame(data)
        df.to_csv(file_path, index=False)
        
        return {
            "success": True,
            "message": f"File berhasil disimpan sebagai {filename}",
            "filename": filename,
            "file_path": file_path,
            "download_url": f"/results/{filename}",
            "format": format_type
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error saving file: {str(e)}")

@app.post("/analyze-csv")
async def analyze_csv(request: dict):
    """
    Analisis data keuangan dari CSV yang sudah tersedia
    
    Args:
        request: Dictionary dengan key 'filename' yang merujuk ke file CSV di folder result
        
    Returns:
        JSON dengan hasil analisis lengkap termasuk Financial Summary, Ratios, dan WI Cycle
    """
    try:
        filename = request.get("filename")
        if not filename:
            raise HTTPException(status_code=400, detail="Filename tidak boleh kosong")
        
        # Path ke file CSV di folder result
        csv_path = os.path.join(RESULT_DIR, filename)
        
        if not os.path.exists(csv_path):
            raise HTTPException(status_code=404, detail=f"File {filename} tidak ditemukan di folder result")
        
        # Analisis CSV
        print(f"🔍 Starting CSV analysis: {filename}")
        analysis_result = analyze_csv_file(csv_path)
        
        if not analysis_result["success"]:
            raise HTTPException(status_code=500, detail=analysis_result["message"])
        
        return {
            "success": True,
            "message": "Analisis CSV berhasil diselesaikan",
            "filename": filename,
            "original_data": analysis_result["original_data"],
            "financial_summary": analysis_result["financial_summary"],
            "complete_analysis": analysis_result["complete_analysis"],
            "columns": analysis_result["columns"],
            "analysis_sections": {
                "financial_highlight": "Ringkasan keuangan dengan persentase terhadap sales",
                "financial_ratio": "Rasio keuangan termasuk Revenue Growth, Current Ratio, EBITDA, DSR, dll",
                "wi_cycle": "Working Capital Cycle analysis termasuk AR DOH, INV DOH, AP DOH, dll"
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error during CSV analysis: {str(e)}")

@app.get("/analyze-csv/{filename}")
async def analyze_csv_by_filename(filename: str):
    """
    Analisis data keuangan dari CSV yang sudah tersedia berdasarkan filename
    
    Args:
        filename: Nama file CSV di folder result
        
    Returns:
        JSON dengan hasil analisis lengkap
    """
    return await analyze_csv({"filename": filename})

@app.put("/update-csv-data/{filename}")
async def update_csv_data(filename: str, request: dict):
    """
    Update data CSV yang sudah diedit oleh user
    
    Args:
        filename: Nama file CSV yang akan diupdate
        request: Dictionary dengan key 'data' yang berisi data yang sudah diedit
        
    Returns:
        JSON konfirmasi update berhasil
    """
    try:
        updated_data = request.get("data", [])
        if not updated_data:
            raise HTTPException(status_code=400, detail="Data tidak boleh kosong")
        
        # Path file CSV
        csv_path = os.path.join(RESULT_DIR, filename)
        if not os.path.exists(csv_path):
            raise HTTPException(status_code=404, detail=f"File {filename} tidak ditemukan")
        
        # Convert updated data back to CSV format
        if updated_data:
            # Group data by years and metrics
            data_dict = {}
            years = sorted(list(set([item.get('tahun') for item in updated_data])))
            
            for item in updated_data:
                metric_name = item.get('name', '')
                year = item.get('tahun')
                value = item.get('value', 0)
                
                if metric_name not in data_dict:
                    data_dict[metric_name] = {'name': metric_name}
                
                data_dict[metric_name][str(year)] = value
            
            # Create CSV content matching original format (year columns first, then name)
            import csv
            import io
            import shutil
            
            output = io.StringIO()
            # Format: year1,year2,...,name (matching original CSV structure)
            fieldnames = [str(year) for year in years] + ['name']
            writer = csv.DictWriter(output, fieldnames=fieldnames)
            
            writer.writeheader()
            for metric_name, row_data in data_dict.items():
                # Reformat row data to match fieldnames order
                csv_row = {}
                for year in years:
                    csv_row[str(year)] = row_data.get(str(year), 0)
                csv_row['name'] = metric_name
                writer.writerow(csv_row)
            
            csv_content = output.getvalue()
            
            # Backup original file
            backup_path = csv_path + '.backup'
            if os.path.exists(csv_path):
                import shutil
                shutil.copy2(csv_path, backup_path)
            
            # Write updated data
            with open(csv_path, 'w', newline='', encoding='utf-8') as f:
                f.write(csv_content)
            
            return {
                "success": True,
                "message": f"Data CSV {filename} berhasil diupdate",
                "filename": filename,
                "backup_created": backup_path,
                "updated_records": len(updated_data)
            }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating CSV data: {str(e)}")

@app.post("/financial-insights")
async def generate_financial_insights(request: dict):
    """
    Generate financial insights using Gemini AI based on Financial Analysis Summary
    
    Args:
        request: Dictionary dengan key 'analysis_data' yang berisi complete analysis data
        
    Returns:
        JSON dengan insights dari AI tentang kondisi keuangan perusahaan
    """
    try:
        analysis_data = request.get("analysis_data", [])
        if not analysis_data:
            raise HTTPException(status_code=400, detail="Analysis data tidak boleh kosong")
        
        # Initialize Financial Health Advisor
        advisor = FinancialHealthAdvisor()
        
        # Generate insights
        print("🤖 Generating financial insights with Gemini...")
        result = advisor.analyze_financial_health(analysis_data)
        
        return {
            "success": result["success"],
            "message": result["message"],
            "insights": result["insights"],
            "metadata": {
                "data_points_analyzed": len(analysis_data),
                "ai_model": "GroqCloud Llama 70B",
                "analysis_type": "Financial Health Assessment"
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating insights: {str(e)}")

@app.get("/sample-data")
async def get_sample_data():
    """Endpoint untuk testing - return sample data dalam format pivot"""
    pivot_data = [
        {
            "name": "jumlah asset lancar",
            "2022": 1200000000,
            "2023": 1500000000
        },
        {
            "name": "jumlah kewajiban jangka pendek",
            "2022": 600000000,
            "2023": 800000000
        },
        {
            "name": "laba usaha",
            "2022": 150000000,
            "2023": 200000000
        },
        {
            "name": "piutang usaha",
            "2022": 300000000,
            "2023": 400000000
        },
        {
            "name": "persediaan",
            "2022": 200000000,
            "2023": 250000000
        }
    ]
    
    return {
        "sample_data": pivot_data,  # Gunakan pivot format sebagai default
        "pivot_data": pivot_data,
        "years_analyzed": [2022, 2023],
        "is_pivot_format": True,
        "message": "Sample data untuk testing (pivot format dengan tahun sebagai column)"
    }

if __name__ == "__main__":
    import uvicorn
    import os
    
    # Get port from environment variable (Cloud Run uses PORT env var)
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)

