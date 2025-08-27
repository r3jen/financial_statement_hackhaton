import React, { useState, useEffect } from 'react';
import { X, Download, ArrowLeft, Calculator, TrendingUp } from 'lucide-react';
import { financialAnalysisAPI, FinancialAnalysisResponse } from '../services/api';
import { FinancialAnalysisTable } from './FinancialAnalysisTable';
import { FinancialInsightsPanel } from './FinancialInsightsPanel';

interface FileDataViewerProps {
  filename: string;
  onClose: () => void;
}

export const FileDataViewer: React.FC<FileDataViewerProps> = ({ filename, onClose }) => {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [analysisData, setAnalysisData] = useState<FinancialAnalysisResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const itemsPerPage = 20;

  useEffect(() => {
    loadFileData();
    runFinancialAnalysis(); // Auto-run analysis when file loads
  }, [filename]);

  const loadFileData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Download dan parse CSV
      const blob = await financialAnalysisAPI.downloadCSV(filename);
      const text = await blob.text();
      
      // Parse CSV
      const lines = text.split('\n');
      const headers = lines[0].split(',');
      const rows = lines.slice(1).filter(line => line.trim()).map(line => {
        const values = line.split(',');
        const row: any = {};
        headers.forEach((header, index) => {
          row[header.trim()] = values[index] ? values[index].trim() : '';
        });
        return row;
      });
      
      setData(rows);
    } catch (err) {
      console.error('Failed to load file data:', err);
      setError('Gagal memuat data dari file');
    } finally {
      setIsLoading(false);
    }
  };

  const runFinancialAnalysis = async () => {
    try {
      setIsAnalyzing(true);
      setError(null);
      
      const result = await financialAnalysisAPI.analyzeCSVFile(filename);
      setAnalysisData(result);
      
    } catch (err) {
      console.error('Analysis failed:', err);
      setError('Gagal melakukan analisis finansial. Pastikan backend berjalan.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const exportToCSV = () => {
    if (!data || data.length === 0) return;
    
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => row[header]).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `view_${filename}`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(link);
  };

  const formatValue = (value: string) => {
    if (!value) return '-';
    
    // Check if it's a number
    const numValue = parseFloat(value.replace(/[^\d.-]/g, ''));
    if (!isNaN(numValue)) {
      return numValue.toLocaleString('id-ID');
    }
    
    return value;
  };

  // Filter data based on search
  const filteredData = data.filter(row => {
    if (!searchTerm) return true;
    return Object.values(row).some(value => {
      if (value === null || value === undefined) return false;
      return value.toString().toLowerCase().includes(searchTerm.toLowerCase());
    });
  });

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = filteredData.slice(startIndex, endIndex);

  if (isLoading) {
    return (
      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        border: '1px solid #f1f5f9',
        marginBottom: '24px',
      }}>
        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{
            display: 'inline-block',
            width: '40px',
            height: '40px',
            border: '4px solid #e5e7eb',
            borderTop: '4px solid #3b82f6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            marginBottom: '16px',
          }} />
          <p style={{ color: '#6b7280' }}>Memuat data dari {filename}...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        border: '1px solid #f1f5f9',
        marginBottom: '24px',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '16px',
        }}>
          <div style={{
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            background: '#ef4444',
          }} />
          <span style={{ color: '#dc2626', fontWeight: '600' }}>
            Error: {error}
          </span>
        </div>
        <button
          onClick={onClose}
          style={{
            background: '#ef4444',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            padding: '8px 16px',
            fontSize: '13px',
            fontWeight: '500',
            cursor: 'pointer',
          }}
        >
          Kembali
        </button>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        border: '1px solid #f1f5f9',
        marginBottom: '24px',
        textAlign: 'center',
        color: '#6b7280',
      }}>
        <p>Tidak ada data yang ditemukan dalam file ini.</p>
        <button
          onClick={onClose}
          style={{
            background: '#3b82f6',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            padding: '8px 16px',
            fontSize: '13px',
            fontWeight: '500',
            cursor: 'pointer',
            marginTop: '16px',
          }}
        >
          Kembali
        </button>
      </div>
    );
  }

  const headers = Object.keys(data[0]);

  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
      border: '1px solid #f1f5f9',
      marginBottom: '24px',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <button
            onClick={onClose}
            style={{
              background: '#6b7280',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              padding: '8px 12px',
              fontSize: '13px',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <ArrowLeft size={14} />
            Kembali
          </button>
          
          <h3 style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#1f2937',
            margin: 0,
          }}>
            Data dari: {filename}
          </h3>
        </div>

        <div style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
        }}>
          {isAnalyzing && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              background: '#f3f4f6',
              borderRadius: '6px',
              fontSize: '13px',
              color: '#6b7280',
            }}>
              <div style={{
                width: '14px',
                height: '14px',
                border: '2px solid #d1d5db',
                borderTop: '2px solid #3b82f6',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
              }} />
              Analyzing...
            </div>
          )}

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
      </div>

      {/* Search */}
      <div style={{
        marginBottom: '20px',
        display: 'flex',
        gap: '16px',
        alignItems: 'center',
        flexWrap: 'wrap',
      }}>
        <input
          type="text"
          placeholder="Cari data..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #d1d5db',
            fontSize: '14px',
            minWidth: '200px',
          }}
        />
        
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

      {/* Original CSV Data Table */}
      <div style={{
        overflowX: 'auto',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        marginBottom: '20px',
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
                minWidth: '60px',
              }}>
                No
              </th>
              {headers.map((header, index) => (
                <th key={index} style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontWeight: '600',
                  color: '#374151',
                  borderRight: '1px solid #e5e7eb',
                  minWidth: '120px',
                }}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentData.map((row, index) => (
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
                {headers.map((header, headerIndex) => (
                  <td key={headerIndex} style={{
                    padding: '12px 16px',
                    borderRight: '1px solid #e5e7eb',
                    color: '#374151',
                    fontSize: '13px',
                  }}>
                    {formatValue(row[header])}
                  </td>
                ))}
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

      {/* Financial Analysis Table */}
      {analysisData && (
        <FinancialAnalysisTable
          analysisData={analysisData.complete_analysis}
          columns={analysisData.columns}
        />
      )}

      {/* Financial Insights Panel */}
      {analysisData && analysisData.complete_analysis && (
        <FinancialInsightsPanel
          analysisData={analysisData.complete_analysis}
          isVisible={true}
        />
      )}
    </div>
  );
};
