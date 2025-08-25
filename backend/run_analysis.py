#!/usr/bin/env python3
"""
Script standalone untuk menjalankan analisis keuangan
"""

import os
import sys
from financial_analyzer import analyze_pdf_files

def main():
    """Main function untuk analisis standalone"""
    print("🔍 Financial Ratio Analysis - Standalone Mode")
    print("=" * 60)
    
    # Cek apakah ada file PDF di folder
    pdf_files = []
    current_dir = os.getcwd()
    
    # Cari file PDF di folder saat ini
    for file in os.listdir(current_dir):
        if file.lower().endswith('.pdf'):
            pdf_files.append(file)
    
    if not pdf_files:
        print("❌ Tidak ada file PDF ditemukan di folder saat ini")
        print("📁 Folder:", current_dir)
        print("\n💡 Tips:")
        print("   - Letakkan file PDF di folder yang sama dengan script ini")
        print("   - Atau jalankan dari folder yang berisi file PDF")
        print("   - File PDF yang didukung:")
        print("     • Laporan Laba Rugi")
        print("     • Neraca")
        print("     • Laporan Keuangan Audited")
        return
    
    print(f"📄 File PDF ditemukan: {len(pdf_files)}")
    for i, file in enumerate(pdf_files, 1):
        print(f"   {i}. {file}")
    
    print("\n🚀 Memulai analisis...")
    print("⚠️  Pastikan API keys sudah dikonfigurasi dengan benar")
    print("⏳ Proses ini mungkin memakan waktu beberapa menit...")
    
    try:
        # Jalankan analisis
        result_df = analyze_pdf_files(pdf_files, "result")
        
        print("\n✅ Analisis selesai!")
        print(f"📊 Total records: {len(result_df)}")
        print(f"💾 File CSV disimpan di: result/financial_analysis_result.csv")
        
        # Tampilkan sample data
        print("\n📋 Sample data (10 records pertama):")
        print("-" * 80)
        print(f"{'Tahun':<6} {'Metrik':<40} {'Nilai':<15}")
        print("-" * 80)
        
        for _, row in result_df.head(10).iterrows():
            tahun = str(row['tahun'])
            name = row['name'][:39] + "..." if len(row['name']) > 40 else row['name']
            value = f"{row['value']:,}"
            print(f"{tahun:<6} {name:<40} {value:<15}")
        
        if len(result_df) > 10:
            print(f"... dan {len(result_df) - 10} records lainnya")
        
        print("\n🎯 Metrik yang berhasil dianalisis:")
        metrics = result_df['name'].unique()
        for i, metric in enumerate(metrics, 1):
            print(f"   {i:2d}. {metric}")
        
        print(f"\n📅 Tahun yang dianalisis:")
        years = sorted(result_df['tahun'].unique())
        for year in years:
            count = len(result_df[result_df['tahun'] == year])
            print(f"   • {year}: {count} metrik")
        
    except Exception as e:
        print(f"\n❌ Error selama analisis: {e}")
        print("\n🔧 Troubleshooting:")
        print("   1. Pastikan API keys valid")
        print("   2. Cek koneksi internet")
        print("   3. Pastikan file PDF tidak corrupt")
        print("   4. Cek error log di atas")
        return
    
    print("\n🎉 Analisis berhasil diselesaikan!")
    print("📁 Hasil tersimpan di folder 'result/'")
    print("🔗 Untuk menggunakan API, jalankan: python run.py")

if __name__ == "__main__":
    main()

