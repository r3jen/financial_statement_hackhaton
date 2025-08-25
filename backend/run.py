#!/usr/bin/env python3
"""
Script untuk menjalankan FastAPI server
"""

import uvicorn

if __name__ == "__main__":
    print("🚀 Starting Financial Ratio Analysis API...")
    print("📖 API Documentation: http://localhost:8000/docs")
    print("🔍 Health Check: http://localhost:8000/health")
    print("📊 Root: http://localhost:8000/")
    
    uvicorn.run(
        "main:app",  # Gunakan import string untuk enable reload
        host="0.0.0.0",
        port=8000,
        reload=True,  # Sekarang reload akan bekerja
        log_level="info"
    )
