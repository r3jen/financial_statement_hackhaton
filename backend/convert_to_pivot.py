import pandas as pd
import os

def convert_existing_file_to_pivot():
    """Konversi file CSV yang ada ke format pivot"""
    
    # Path file yang ada
    result_dir = "result"
    long_file = os.path.join(result_dir, "financial_analysis_result.csv")
    
    if not os.path.exists(long_file):
        print(f"❌ File {long_file} tidak ditemukan")
        return
    
    try:
        # Baca file yang ada
        print(f"📖 Reading existing file: {long_file}")
        df = pd.read_csv(long_file)
        
        print(f"📊 Original data shape: {df.shape}")
        print(f"📊 Columns: {df.columns.tolist()}")
        print(f"📊 Years found: {sorted(df['tahun'].unique())}")
        
        # Buat pivot table
        print("\n🔄 Converting to pivot format...")
        df_pivot = df.pivot(index="name", columns="tahun", values="value").reset_index()
        
        # Rename columns untuk clarity
        df_pivot.columns.name = None
        
        print(f"📊 Pivot table shape: {df_pivot.shape}")
        print(f"📊 Pivot columns: {df_pivot.columns.tolist()}")
        
        # Backup file lama
        backup_file = os.path.join(result_dir, "financial_analysis_result_backup.csv")
        df.to_csv(backup_file, index=False)
        print(f"💾 Backup saved to: {backup_file}")
        
        # Simpan pivot table sebagai file utama
        df.to_csv(long_file, index=False)  # Simpan long format dulu sebagai backup
        pivot_file = os.path.join(result_dir, "financial_analysis_result.csv")
        df_pivot.to_csv(pivot_file, index=False)
        
        print(f"✅ Pivot table saved to: {pivot_file}")
        
        # Print sample pivot table
        print("\n📊 Pivot Table Preview:")
        print(df_pivot.head())
        
        # Print info
        years = [col for col in df_pivot.columns if col != 'name']
        print(f"\n📊 Pivot table created with {len(df_pivot)} metrics across {len(years)} years: {years}")
        
        return df_pivot
        
    except Exception as e:
        print(f"❌ Error during conversion: {e}")
        return None

if __name__ == "__main__":
    print("🔄 Converting existing CSV to pivot format...")
    result = convert_existing_file_to_pivot()
    
    if result is not None:
        print("\n✅ Conversion completed successfully!")
    else:
        print("\n❌ Conversion failed!")
