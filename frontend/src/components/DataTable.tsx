import React, { useState } from 'react';
import { FinancialMetric } from '../services/api';
import { Download, Search, Filter } from 'lucide-react';

interface DataTableProps {
  data: FinancialMetric[];
}

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  if (!data || data.length === 0) {
    return null;
  }

  // Get unique years
  const years = Array.from(new Set(data.map(item => item.tahun))).sort((a, b) => b - a);
  
  // Filter data based on year and search
  const filteredData = data.filter(item => {
    const yearMatch = selectedYear === 'all' || item.tahun.toString() === selectedYear;
    const searchMatch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    return yearMatch && searchMatch;
  });

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = filteredData.slice(startIndex, endIndex);

  const exportToCSV = () => {
    const csvContent = [
      ['Tahun', 'Metrik', 'Nilai'],
      ...filteredData.map(item => [item.tahun, item.name, item.value])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `financial_data_${selectedYear === 'all' ? 'all' : selectedYear}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatValue = (value: number) => {
    return value.toLocaleString('id-ID');
  };

  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
      border: '1px solid #f1f5f9',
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
          Data Keuangan
        </h3>

        <button
          onClick={exportToCSV}
          style={{
            background: '#10b981',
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
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: '16px',
        marginBottom: '24px',
        flexWrap: 'wrap',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Filter size={16} color="#6b7280" />
          <span style={{ fontSize: '14px', color: '#6b7280' }}>Filter:</span>
        </div>

        {/* Year Filter */}
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          style={{
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #d1d5db',
            fontSize: '14px',
            background: '#ffffff',
          }}
        >
          <option value="all">Semua Tahun</option>
          {years.map(year => (
            <option key={year} value={year.toString()}>{year}</option>
          ))}
        </select>

        {/* Search Filter */}
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: '#9ca3af',
          }} />
          <input
            type="text"
            placeholder="Cari metrik..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: '8px 12px 8px 36px',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              fontSize: '14px',
              minWidth: '200px',
            }}
          />
        </div>

        <span style={{
          fontSize: '12px',
          color: '#6b7280',
          padding: '4px 8px',
          background: '#f3f4f6',
          borderRadius: '4px',
        }}>
          {filteredData.length} dari {data.length} records
        </span>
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
                minWidth: '80px',
              }}>
                No
              </th>
              <th style={{
                padding: '12px 16px',
                textAlign: 'left',
                fontWeight: '600',
                color: '#374151',
                borderRight: '1px solid #e5e7eb',
                minWidth: '100px',
              }}>
                Tahun
              </th>
              <th style={{
                padding: '12px 16px',
                textAlign: 'left',
                fontWeight: '600',
                color: '#374151',
                borderRight: '1px solid #e5e7eb',
                minWidth: '300px',
              }}>
                Metrik
              </th>
              <th style={{
                padding: '12px 16px',
                textAlign: 'right',
                fontWeight: '600',
                color: '#374151',
                minWidth: '150px',
              }}>
                Nilai
              </th>
            </tr>
          </thead>
          <tbody>
            {currentData.map((item, index) => (
              <tr key={index} style={{
                borderBottom: '1px solid #f3f4f6',
                background: index % 2 === 0 ? '#ffffff' : '#f9fafb',
              }}>
                <td style={{
                  padding: '12px 16px',
                  borderRight: '1px solid #e5e7eb',
                  color: '#6b7280',
                  fontSize: '13px',
                }}>
                  {startIndex + index + 1}
                </td>
                <td style={{
                  padding: '12px 16px',
                  borderRight: '1px solid #e5e7eb',
                  fontWeight: '600',
                  color: '#1f2937',
                }}>
                  {item.tahun}
                </td>
                <td style={{
                  padding: '12px 16px',
                  borderRight: '1px solid #e5e7eb',
                  color: '#374151',
                  lineHeight: '1.4',
                }}>
                  {item.name}
                </td>
                <td style={{
                  padding: '12px 16px',
                  textAlign: 'right',
                  fontWeight: '600',
                  color: '#059669',
                  fontFamily: 'monospace',
                  fontSize: '13px',
                }}>
                  {formatValue(item.value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px',
          marginTop: '24px',
        }}>
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            style={{
              padding: '8px 12px',
              border: '1px solid #d1d5db',
              background: currentPage === 1 ? '#f3f4f6' : '#ffffff',
              color: currentPage === 1 ? '#9ca3af' : '#374151',
              borderRadius: '6px',
              cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
              fontSize: '13px',
            }}
          >
            Previous
          </button>

          <span style={{
            padding: '8px 12px',
            fontSize: '13px',
            color: '#6b7280',
          }}>
            Halaman {currentPage} dari {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            style={{
              padding: '8px 12px',
              border: '1px solid #d1d5db',
              background: currentPage === totalPages ? '#f3f4f6' : '#ffffff',
              color: currentPage === totalPages ? '#9ca3af' : '#374151',
              borderRadius: '6px',
              cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
              fontSize: '13px',
            }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};
