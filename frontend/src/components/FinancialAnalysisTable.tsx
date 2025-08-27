import React from 'react';

interface FinancialAnalysisTableProps {
  analysisData: any[];
  columns: string[];
}

export const FinancialAnalysisTable: React.FC<FinancialAnalysisTableProps> = ({
  analysisData,
  columns
}) => {
  const formatValue = (value: string | number, columnIndex: number, rowData: any): string => {
    if (!value || value === '') return '';
    
    const str = value.toString();
    
    // Jika sudah ada format % return as is
    if (str.includes('%')) {
      return str;
    }
    
    // Jika kolom pertama (FINANCIAL HIGHLIGHT), return as is
    if (columnIndex === 0) {
      return str;
    }
    
    // Tentukan section saat ini berdasarkan context
    const getCurrentSection = (): 'financial_highlight' | 'financial_ratio' | 'wi_cycle' => {
      // Cari row index dari data ini dalam analysisData
      const currentRowIndex = analysisData.findIndex(row => row === rowData);
      
      let currentSection: 'financial_highlight' | 'financial_ratio' | 'wi_cycle' = 'financial_highlight';
      
      // Loop dari awal sampai row saat ini untuk menentukan section
      for (let i = 0; i <= currentRowIndex; i++) {
        const row = analysisData[i];
        const highlight = row?.['FINANCIAL HIGHLIGHT'] || '';
        
        if (highlight === 'FINANCIAL RATIO') {
          currentSection = 'financial_ratio';
        } else if (highlight === 'WI CYCLE') {
          currentSection = 'wi_cycle';
        }
      }
      
      return currentSection;
    };
    
    // Untuk kolom nilai (Dec-2021, Dec-2022)
    const columnName = columns[columnIndex];
    if (columnName && columnName.startsWith('Dec-')) {
      const section = getCurrentSection();
      const itemName = rowData['FINANCIAL HIGHLIGHT'] || '';
      
      // Check if this item should be formatted as rupiah
      const shouldFormatAsRupiah = (): boolean => {
        // FINANCIAL HIGHLIGHT - semua item
        if (section === 'financial_highlight') {
          return true;
        }
        
        // FINANCIAL RATIO - hanya EBITDA dan Interest Expense
        if (section === 'financial_ratio') {
          return itemName === 'EBITDA' || itemName === 'Interest Expense';
        }
        
        // WI CYCLE - hanya AR, INV, AP, AE (raw values)
        if (section === 'wi_cycle') {
          return itemName === 'AR' || itemName === 'INV' || itemName === 'AP' || itemName === 'AE';
        }
        
        return false;
      };
      
      if (shouldFormatAsRupiah()) {
        // Parse angka dan format sebagai rupiah
        const numStr = str.replace(/[^\d.-]/g, '');
        const num = parseFloat(numStr);
        
        if (!isNaN(num) && num !== 0) {
          // Format dengan separator ribuan Indonesia
          const formatted = new Intl.NumberFormat('id-ID').format(num);
          return `Rp ${formatted}`;
        }
      }
      
      // Return nilai original untuk item lainnya
      return str;
    }
    
    return str;
  };

  const isHeaderRow = (row: any): boolean => {
    const highlight = row['FINANCIAL HIGHLIGHT'] || '';
    return highlight === 'FINANCIAL RATIO' || highlight === 'WI CYCLE';
  };

  const isEmptyRow = (row: any): boolean => {
    const highlight = row['FINANCIAL HIGHLIGHT'] || '';
    return highlight === '' && Object.values(row).every(v => v === '' || v === null || v === undefined);
  };

  const getRowStyle = (row: any, index: number): React.CSSProperties => {
    if (isHeaderRow(row)) {
      return {
        background: '#f8fafc',
        borderTop: index > 0 ? '2px solid #e2e8f0' : 'none',
        borderBottom: '1px solid #e2e8f0',
        fontWeight: '700',
        color: '#1e293b',
        fontSize: '14px',
      };
    }
    
    if (isEmptyRow(row)) {
      return {
        background: '#ffffff',
        height: '8px',
        borderBottom: 'none',
      };
    }
    
    return {
      background: index % 2 === 0 ? '#ffffff' : '#f9fafb',
      borderBottom: '1px solid #f1f5f9',
    };
  };

  const getCellStyle = (columnIndex: number, isHeader: boolean, isEmpty: boolean): React.CSSProperties => {
    const baseStyle: React.CSSProperties = {
      padding: isEmpty ? '4px 16px' : '10px 16px',
      borderRight: columnIndex < columns.length - 1 ? '1px solid #e5e7eb' : 'none',
      fontSize: '13px',
      fontFamily: columnIndex === 0 ? 'inherit' : 'ui-monospace, SFMono-Regular, "SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    };

    if (isEmpty) {
      return {
        ...baseStyle,
        color: 'transparent',
      };
    }

    if (isHeader) {
      return {
        ...baseStyle,
        fontWeight: '700',
        color: '#1e293b',
        fontFamily: 'inherit',
      };
    }

    if (columnIndex === 0) {
      return {
        ...baseStyle,
        fontWeight: '500',
        color: '#374151',
        minWidth: '250px',
        textAlign: 'left' as const,
      };
    }

    return {
      ...baseStyle,
      color: '#1f2937',
      textAlign: 'right' as const,
      minWidth: '120px',
    };
  };

  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '8px',
      border: '1px solid #e5e7eb',
      marginTop: '20px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    }}>
      {/* Header */}
      <div style={{
        background: '#f8fafc',
        padding: '16px 20px',
        borderBottom: '1px solid #e5e7eb',
        borderRadius: '8px 8px 0 0',
      }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: '600',
          color: '#1f2937',
          margin: 0,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          📊 Financial Analysis Summary
        </h3>
        <p style={{
          fontSize: '14px',
          color: '#6b7280',
          margin: '4px 0 0 0',
        }}>
          Complete spreading dengan Financial Highlights, Ratios, dan Working Capital Cycle
        </p>
      </div>

      {/* Table */}
      <div style={{
        overflowX: 'auto',
        maxHeight: 'none', // No scroll limit
      }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '13px',
        }}>
          <thead>
            <tr style={{
              background: '#f1f5f9',
              borderBottom: '2px solid #e2e8f0',
            }}>
              {columns.map((header, index) => (
                <th key={index} style={{
                  padding: '12px 16px',
                  textAlign: index === 0 ? 'left' : 'center',
                  fontWeight: '600',
                  color: '#374151',
                  borderRight: index < columns.length - 1 ? '1px solid #e5e7eb' : 'none',
                  fontSize: '14px',
                  minWidth: index === 0 ? '250px' : '120px',
                }}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {analysisData.map((row, rowIndex) => {
              const isHeader = isHeaderRow(row);
              const isEmpty = isEmptyRow(row);
              
              return (
                <tr key={rowIndex} style={getRowStyle(row, rowIndex)}>
                  {columns.map((column, colIndex) => {
                    const value = row[column] || '';
                    
                    return (
                      <td key={colIndex} style={getCellStyle(colIndex, isHeader, isEmpty)}>
                        {isEmpty ? '' : formatValue(value, colIndex, row)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer Info */}
      <div style={{
        background: '#f8fafc',
        padding: '12px 20px',
        borderTop: '1px solid #e5e7eb',
        borderRadius: '0 0 8px 8px',
        fontSize: '12px',
        color: '#6b7280',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span>
          Total rows: {analysisData.length} | Columns: {columns.length}
        </span>
        <span>
          💡 Format seperti output dataframe Python
        </span>
      </div>
    </div>
  );
};
