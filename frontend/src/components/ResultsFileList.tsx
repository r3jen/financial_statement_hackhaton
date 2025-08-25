import React, { useState, useEffect } from 'react';
import { FileText, Download, Eye, Calendar, Database } from 'lucide-react';
import { financialAnalysisAPI, AvailableFile } from '../services/api';

interface ResultsFileListProps {
  onFileSelect: (filename: string) => void;
}

export const ResultsFileList: React.FC<ResultsFileListProps> = ({ onFileSelect }) => {
  const [files, setFiles] = useState<AvailableFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    try {
      setIsLoading(true);
      const results = await financialAnalysisAPI.getResultsList();
      setFiles(results.available_files);
      setError(null);
    } catch (err) {
      console.error('Failed to load results:', err);
      setError('Gagal memuat daftar file hasil analisis');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    loadResults();
  };

  const handleDownload = async (filename: string) => {
    try {
      const blob = await financialAnalysisAPI.downloadCSV(filename);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError('Gagal download file');
    }
  };

  const formatFileSize = (sizeMB: number) => {
    if (sizeMB < 1) {
      return `${(sizeMB * 1024).toFixed(1)} KB`;
    }
    return `${sizeMB.toFixed(1)} MB`;
  };

  const getFileType = (filename: string) => {
    if (filename.includes('pivot')) {
      return { type: 'Pivot Table', color: '#8b5cf6', icon: <Database size={16} /> };
    }
    return { type: 'Long Format', color: '#3b82f6', icon: <FileText size={16} /> };
  };

  if (isLoading) {
    return (
      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        border: '1px solid #f1f5f9',
        textAlign: 'center',
      }}>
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
        <p style={{ color: '#6b7280' }}>Memuat daftar file...</p>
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
          onClick={handleRefresh}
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
          Coba Lagi
        </button>
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        border: '1px solid #f1f5f9',
        textAlign: 'center',
        color: '#6b7280',
      }}>
        <FileText size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />
        <h3 style={{
          fontSize: '18px',
          fontWeight: '600',
          color: '#374151',
          marginBottom: '8px',
        }}>
          Belum Ada File Hasil Analisis
        </h3>
        <p style={{ fontSize: '14px' }}>
          Upload PDF untuk memulai analisis dan lihat hasilnya di sini
        </p>
      </div>
    );
  }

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
          File Hasil Analisis ({files.length})
        </h3>
        
        <button
          onClick={handleRefresh}
          style={{
            background: '#3b82f6',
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
          <Calendar size={14} />
          Refresh
        </button>
      </div>

      <div style={{
        display: 'grid',
        gap: '16px',
      }}>
        {files.map((file, index) => {
          const fileType = getFileType(file.filename);
          
          return (
            <div
              key={index}
              style={{
                padding: '20px',
                background: '#f8fafc',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f1f5f9';
                e.currentTarget.style.borderColor = '#cbd5e1';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#f8fafc';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '12px',
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '8px',
                  }}>
                    {fileType.icon}
                    <h4 style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#1f2937',
                      margin: 0,
                    }}>
                      {file.filename}
                    </h4>
                  </div>
                  
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    fontSize: '13px',
                    color: '#6b7280',
                  }}>
                    <span style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}>
                      <FileText size={14} />
                      {formatFileSize(file.size_mb)}
                    </span>
                    
                    <span style={{
                      background: fileType.color,
                      color: '#ffffff',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: '600',
                    }}>
                      {fileType.type}
                    </span>
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  gap: '8px',
                }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onFileSelect(file.filename);
                    }}
                    style={{
                      background: '#10b981',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '8px 12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Eye size={14} />
                    Lihat Data
                  </button>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload(file.filename);
                    }}
                    style={{
                      background: '#3b82f6',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '8px 12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Download size={14} />
                    Download
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
