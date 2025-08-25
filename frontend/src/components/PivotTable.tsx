import React from 'react';
import { Download } from 'lucide-react';

interface PivotTableProps {
  data: any[];
  years: number[];
}

export const PivotTable: React.FC<PivotTableProps> = ({ data, years }) => {
  if (!data || data.length === 0) {
    return null;
  }

  const exportToCSV = () => {
    // Get all unique years from data
    const allYears = years.length > 0 ? years : 
      Object.keys(data[0]).filter(key => key !== 'name').sort();
    
    const csvContent = [
      ['Metrik', ...allYears],
      ...data.map(row => [
        row.name,
        ...allYears.map(year => row[year] || 0)
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `financial_pivot_table.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatValue = (value: number) => {
    if (!value && value !== 0) return '-';
    return value.toLocaleString('id-ID');
  };

  // Get all years from data if not provided
  const allYears = years.length > 0 ? years : 
    Object.keys(data[0]).filter(key => key !== 'name').sort((a, b) => parseInt(a) - parseInt(b));

  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
      border: '1px solid #f1f5f9',
      marginTop: '24px',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <h3 style={{
          fontSize: '20px',
          fontWeight: '600',
          color: '#1f2937',
          margin: 0,
        }}>
          Data Keuangan - Tahun sebagai Column
        </h3>

        <button
          onClick={exportToCSV}
          style={{
            background: '#8b5cf6',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            padding: '8px 16px',
            fontSize: '13px',
            fontWeight: '500',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <Download size={14} />
          Export Pivot CSV
        </button>
      </div>

      {/* Table */}
      <div style={{
        overflowX: 'auto',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
      }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '14px',
        }}>
          <thead>
            <tr style={{
              background: '#f9fafb',
              borderBottom: '1px solid #e5e7eb',
            }}>
              <th style={{
                padding: '12px 16px',
                textAlign: 'left',
                fontWeight: '600',
                color: '#374151',
                borderRight: '1px solid #e5e7eb',
                minWidth: '300px',
                background: '#f3f4f6',
              }}>
                Metrik Keuangan
              </th>
              {allYears.map(year => (
                <th key={year} style={{
                  padding: '12px 16px',
                  textAlign: 'center',
                  fontWeight: '600',
                  color: '#374151',
                  borderRight: '1px solid #e5e7eb',
                  minWidth: '120px',
                  background: '#f3f4f6',
                }}>
                  {year}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={index} style={{
                borderBottom: '1px solid #f3f4f6',
                background: index % 2 === 0 ? '#ffffff' : '#f9fafb',
              }}>
                <td style={{
                  padding: '12px 16px',
                  borderRight: '1px solid #e5e7eb',
                  fontWeight: '600',
                  color: '#1f2937',
                  background: '#f8fafc',
                }}>
                  {row.name}
                </td>
                {allYears.map(year => (
                  <td key={year} style={{
                    padding: '12px 16px',
                    textAlign: 'right',
                    borderRight: '1px solid #e5e7eb',
                    fontWeight: '500',
                    color: '#059669',
                    fontFamily: 'monospace',
                    fontSize: '13px',
                  }}>
                    {formatValue(row[year])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div style={{
        marginTop: '20px',
        padding: '16px',
        background: '#f8fafc',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}>
          <div>
            <span style={{
              fontSize: '14px',
              color: '#6b7280',
              fontWeight: '500',
            }}>
              Total Metrik: <strong>{data.length}</strong>
            </span>
          </div>
          <div>
            <span style={{
              fontSize: '14px',
              color: '#6b7280',
              fontWeight: '500',
            }}>
              Tahun Analisis: <strong>{allYears.join(', ')}</strong>
            </span>
          </div>
          <div>
            <span style={{
              fontSize: '14px',
              color: '#6b7280',
              fontWeight: '500',
            }}>
              Format: <strong>Pivot Table</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
