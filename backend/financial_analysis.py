import pandas as pd
import numpy as np

def create_financial_summary(df):
    """
    Membuat ringkasan keuangan dengan mapping akun dan perhitungan persentase
    """
    # Mapping accounts
    account_mapping = {
        'pendapatan / penjualan / revenue / sales': 'Sales',
        'HPP / COGS / harga pokok penjualan': 'COGS', 
        'laba kotor / gross profit': 'Gross Profit',
        'laba usaha / operating income': 'Operating Income',
        'laba sebelum pajak / profit before tax': 'Profit/(Loss) Before Tax',
        'laba bersih / net profit': 'Net Profit / (Loss)'
    }
    
    # Filter data untuk akun-akun yang diinginkan
    filtered_accounts = list(account_mapping.keys())
    df_filtered = df[df['name'].isin(filtered_accounts)].copy()
    df_filtered['name'] = df_filtered['name'].map(account_mapping)
    
    # Deteksi kolom tahun secara otomatis (exclude kolom 'name')
    year_columns = [col for col in df.columns if col != 'name']
    year_columns = sorted(year_columns)  # Urutkan tahun
    
    # Ambil nilai sales untuk setiap tahun (untuk perhitungan persentase)
    sales_values = {}
    sales_row = df_filtered[df_filtered['name'] == 'Sales']
    for year in year_columns:
        sales_values[year] = sales_row[year].values[0] if len(sales_row) > 0 else 0
    
    # Buat struktur kolom dinamis
    columns = ['FINANCIAL HIGHLIGHT']
    for year in year_columns:
        columns.extend([f'Dec-{year}', '%'])
    
    # Buat data hasil
    result_data = []
    
    for _, row in df_filtered.iterrows():
        account_name = row['name']
        row_data = [account_name]
        
        # Loop untuk setiap tahun
        for year in year_columns:
            val = row[year]  # Konversi ke milyar
            
            # Hitung persentase
            if account_name == 'Sales':
                pct = 100.0
            else:
                pct = (row[year] / sales_values[year]) * 100 if sales_values[year] != 0 else 0
            
            row_data.extend([f"{val:.2f}", f"{pct:.2f}%"])
        
        result_data.append(row_data)
    
    # Buat DataFrame
    result_df = pd.DataFrame(result_data, columns=columns)
    
    return result_df

def add_financial_ratios(df, summary_df):
    """
    Menambahkan financial ratios ke summary yang sudah ada dengan kalkulasi yang benar
    """
    # Deteksi kolom tahun
    year_columns = [col for col in df.columns if col != 'name']
    year_columns = sorted(year_columns)
    
    # Helper function untuk mengambil nilai
    def get_value(account_name_exact, year):
        matching_rows = df[df['name'] == account_name_exact]
        if len(matching_rows) > 0:
            return matching_rows[year].values[0]
        return 0
    
    # Buat struktur data ratio
    ratio_names = [
        'Revenue Growth',
        'Current Ratio (X)', 
        'Interest Cover',
        'EBITDA',
        'Debt Service Ratio (DSR)',
        'Leverage ratio (x)',
        'Interest Expense',
        'CPLTD'
    ]
    
    # Initialize ratio data structure
    ratio_data = []
    for ratio_name in ratio_names:
        ratio_data.append([ratio_name])
    
    # Hitung ratios untuk setiap tahun
    for i, year in enumerate(year_columns):
        # Ambil data yang diperlukan
        sales = get_value('pendapatan / penjualan / revenue / sales', year)
        prev_sales = get_value('pendapatan / penjualan / revenue / sales', year_columns[i-1]) if i > 0 else 0
        
        current_assets = get_value('jumlah asset lancar', year)
        current_liabilities = get_value('jumlah kewajiban jangka pendek', year)
        
        profit_before_tax = get_value('laba sebelum pajak / profit before tax', year)
        interest_expense_rupiah = get_value('bunga pinjaman (rupiah)', year)
        depreciation = get_value('jumlah beban penyusutan', year)
        
        long_term_debt = get_value('jumlah kewajiban jangka panjang', year)
        equity = get_value('jumlah equitas', year)
        cpltd_value = get_value('utang jangka panjang yang jatuh tempo dalam setahun', year)

        tax_income = get_value('beban pajak penghasilan', year)
        net_profit = get_value('laba bersih / net profit', year)

        # Kalkulasi sesuai rumus yang diberikan
        
        # 1. Revenue Growth
        if i == 0 or prev_sales == 0:
            revenue_growth = 0.0
        else:
            revenue_growth = ((sales - prev_sales) / prev_sales) * 100
        
        # 2. Current Ratio = jumlah asset lancar / jumlah kewajiban jangka pendek
        current_ratio = current_assets / current_liabilities * 100 if current_liabilities != 0 else 0
        
        # 3. EBITDA = [laba sebelum pajak / profit before tax] + bunga pinjaman (rupiah) + jumlah beban penyusutan
        ebitda = depreciation + net_profit + interest_expense_rupiah + tax_income
        
        # 4. Interest Cover = EBITDA / bunga pinjaman (rupiah)
        interest_cover = ebitda / interest_expense_rupiah if interest_expense_rupiah != 0 else 0
        
        # 5. DSR = EBITDA / (bunga pinjaman (rupiah)+utang jangka panjang yang jatuh tempo dalam setahun)
        dsr_denominator = interest_expense_rupiah + cpltd_value
        dsr = ebitda / dsr_denominator if dsr_denominator != 0 else 0
        
        # 6. Leverage Ratio = (jumlah kewajiban jangka panjang+jumlah kewajiban jangka pendek) / jumlah equitas
        total_liabilities = long_term_debt + current_liabilities
        leverage_ratio = total_liabilities / equity if equity != 0 else 0
        
        # 7. Interest Expense = bunga pinjaman (rupiah)
        interest_expense = interest_expense_rupiah
        
        # 8. CPLTD = utang jangka panjang yang jatuh tempo dalam setahun
        cpltd = cpltd_value
        
        # Format dan tambahkan ke ratio_data
        # Revenue Growth
        if i == 0:
            ratio_data[0].extend(['0.00', ''])
        else:
            ratio_data[0].extend([f"{revenue_growth:.2f}%", ''])
        
        # Current Ratio (X)
        ratio_data[1].extend([f"{current_ratio:.2f}%", ''])
        
        # Interest Cover
        ratio_data[2].extend([f"{interest_cover:.2f}", ''])
        
        # EBITDA 
        ratio_data[3].extend([f"{ebitda:.2f}", ''])
        
        
        # Debt Service Ratio (DSR)
        ratio_data[4].extend([f"{dsr:.2f}", ''])
        
        # Leverage ratio (x)
        ratio_data[5].extend([f"{leverage_ratio:.2f}", ''])
        
        # Interest Expense 
        ratio_data[6].extend([f"{interest_expense:.2f}", ''])
        
        # CPLTD 
        ratio_data[7].extend([f"{cpltd:.2f}", ''])
    
    # Tambahkan empty row dan header
    empty_row = [''] * len(summary_df.columns)
    header_row = ['FINANCIAL RATIO'] + [''] * (len(summary_df.columns) - 1)
    
    # Gabungkan dengan summary yang sudah ada
    combined_data = summary_df.values.tolist() + [empty_row] + [header_row] + ratio_data
    
    # Buat DataFrame baru
    result_df = pd.DataFrame(combined_data, columns=summary_df.columns)
    
    return result_df

def add_wi_cycle(df, summary_df):
    """
    Menambahkan WI CYCLE ke summary yang sudah ada
    """
    # Deteksi kolom tahun
    year_columns = [col for col in df.columns if col != 'name']
    year_columns = sorted(year_columns)
    
    # Helper function untuk mengambil nilai
    def get_value(account_name_exact, year):
        matching_rows = df[df['name'] == account_name_exact]
        if len(matching_rows) > 0:
            return matching_rows[year].values[0]
        return 0
    
    # Buat struktur data WI CYCLE
    wi_cycle_names = [
        'AR',
        'INV', 
        'AP',
        'AE',
        'AR DOH',
        'INV DOH',
        'AP DOH',
        'AE DOH',
        'WI DOH'
    ]
    
    # Initialize wi cycle data structure
    wi_cycle_data = []
    for wi_name in wi_cycle_names:
        wi_cycle_data.append([wi_name])
    
    # Hitung WI CYCLE untuk setiap tahun
    for i, year in enumerate(year_columns):
        # Ambil data yang diperlukan
        sales = get_value('pendapatan / penjualan / revenue / sales', year)
        cogs = get_value('HPP / COGS / harga pokok penjualan', year)
        
        ar = get_value('piutang usaha', year)
        inventory = get_value('persediaan', year)
        ap = get_value('hutang usaha', year)
        ae = get_value('biaya yang masih harus dibayar', year)
        
        # Kalkulasi WI CYCLE sesuai rumus yang diberikan
        # AR DOH = (AR/sales) * 365
        ar_doh = (ar / sales) * 365 if sales != 0 else 0
        
        # INV DOH = (persediaan/sales) * 365
        inv_doh = (inventory / sales) * 365 if sales != 0 else 0
        
        # AP DOH = (hutang usaha / COGS) * 365
        ap_doh = (ap / cogs) * 365 if cogs != 0 else 0
        
        # AE DOH = (biaya yang masih harus dibayar / COGS) * 365
        ae_doh = (ae / cogs) * 365 if cogs != 0 else 0
        
        # WI DOH = (AR DOH + INV DOH) - (AP DOH + AE DOH)
        wi_doh = (ar_doh + inv_doh) - (ap_doh + ae_doh)
        
        # Format dan tambahkan ke wi_cycle_data
        # AR
        wi_cycle_data[0].extend([f"{ar:.2f}", ''])
        
        # INV
        wi_cycle_data[1].extend([f"{inventory:.2f}", ''])
        
        # AP
        wi_cycle_data[2].extend([f"{ap:.2f}", ''])
        
        # AE
        wi_cycle_data[3].extend([f"{ae:.2f}", ''])
        
        # AR DOH
        wi_cycle_data[4].extend([f"{ar_doh:.2f}", ''])
        
        # INV DOH
        wi_cycle_data[5].extend([f"{inv_doh:.2f}", ''])
        
        # AP DOH
        wi_cycle_data[6].extend([f"{ap_doh:.2f}", ''])
        
        # AE DOH
        wi_cycle_data[7].extend([f"{ae_doh:.2f}", ''])
        
        # WI DOH
        wi_cycle_data[8].extend([f"{wi_doh:.2f}", ''])
    
    # Tambahkan empty row dan header
    empty_row = [''] * len(summary_df.columns)
    header_row = ['WI CYCLE'] + [''] * (len(summary_df.columns) - 1)
    
    # Gabungkan dengan summary yang sudah ada
    combined_data = summary_df.values.tolist() + [empty_row] + [header_row] + wi_cycle_data
    
    # Buat DataFrame baru
    result_df = pd.DataFrame(combined_data, columns=summary_df.columns)
    
    return result_df

def analyze_csv_file(csv_path):
    """
    Fungsi utama untuk menganalisis file CSV dan mengembalikan hasil lengkap
    """
    try:
        # Baca CSV file
        df = pd.read_csv(csv_path)
        
        # Buat financial summary
        summary_df = create_financial_summary(df)
        
        # Tambahkan financial ratios
        complete_summary = add_financial_ratios(df, summary_df)
        
        # Tambahkan WI cycle
        complete_summary_with_wi = add_wi_cycle(df, complete_summary)
        
        return {
            "success": True,
            "original_data": df.to_dict('records'),
            "financial_summary": summary_df.to_dict('records'),
            "complete_analysis": complete_summary_with_wi.to_dict('records'),
            "columns": complete_summary_with_wi.columns.tolist(),
            "message": "Analisis finansial berhasil diselesaikan"
        }
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "message": "Gagal melakukan analisis finansial"
        }
