import React, { useState, useRef } from 'react';
import { Upload, FileText, Download, AlertCircle, CheckCircle, Loader, Save } from 'lucide-react';
import { financialAnalysisAPI, AnalysisResult, FinancialMetric, SaveFileRequest } from '../services/api';

interface PDFUploaderProps {
  onAnalysisComplete: (data: FinancialMetric[], pivotData?: any[], years?: number[]) => void;
}

export const PDFUploader: React.FC<PDFUploaderProps> = ({ onAnalysisComplete }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [filename, setFilename] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const pdfFiles = files.filter(file => file.type === 'application/pdf');
    
    if (pdfFiles.length !== files.length) {
      setError('Hanya file PDF yang didukung');
      return;
    }

    setSelectedFiles(pdfFiles);
    setError(null);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      setError('Pilih file PDF terlebih dahulu');
      return;
    }

    setIsUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      // Simulasi progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const result = await financialAnalysisAPI.analyzePDFs(selectedFiles);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      setAnalysisResult(result);
      
      // Selalu gunakan pivot data jika tersedia, jika tidak gunakan sample_data
      if (result.pivot_data && result.pivot_data.length > 0) {
        console.log("Using pivot data:", result.pivot_data);
        onAnalysisComplete(
          result.pivot_data, 
          result.pivot_data, 
          result.years_analyzed
        );
      } else {
        console.log("Using sample data:", result.sample_data);
        onAnalysisComplete(
          result.sample_data, 
          result.pivot_data, 
          result.years_analyzed
        );
      }
      
      // Reset setelah 3 detik
      setTimeout(() => {
        setUploadProgress(0);
        setSelectedFiles([]);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }, 3000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat analisis');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveLocal = async () => {
    if (!analysisResult || !filename.trim()) return;

    try {
      setIsSaving(true);
      
      const saveRequest: SaveFileRequest = {
        data: analysisResult.pivot_dataframe || analysisResult.sample_data,
        filename: filename.trim(),
        format: analysisResult.is_pivot_format ? 'pivot' : 'long'
      };

      const saveResponse = await financialAnalysisAPI.saveAnalysisResult(saveRequest);
      
      // Show success message
      setError(null);
      setShowSaveDialog(false);
      setFilename('');
      
      // Optional: trigger callback to refresh file list
      if (onAnalysisComplete) {
        onAnalysisComplete(
          analysisResult.sample_data, 
          analysisResult.pivot_data, 
          analysisResult.years_analyzed
        );
      }
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal save file');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadCSV = async () => {
    if (!analysisResult) return;

    try {
      // Generate filename based on current data
      const filename = `financial_analysis_${new Date().toISOString().split('T')[0]}.csv`;
      
      // Create CSV content from current data
      const data = analysisResult.pivot_dataframe || analysisResult.sample_data;
      if (!data || data.length === 0) {
        setError('Tidak ada data untuk di-download');
        return;
      }

      // Convert data to CSV string
      const headers = Object.keys(data[0]);
      const csvContent = [
        headers.join(','),
        ...data.map(row => 
          headers.map(header => {
            const value = row[header];
            // Handle values that might contain commas
            if (typeof value === 'string' && value.includes(',')) {
              return `"${value}"`;
            }
            return value;
          }).join(',')
        )
      ].join('\n');

      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError('Gagal download file CSV');
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
      border: '1px solid #f1f5f9',
      marginBottom: '24px',
    }}>
      <h3 style={{
        fontSize: '20px',
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}>
        <FileText size={20} />
        Upload Dokumen Keuangan
      </h3>

      {/* File Selection */}
      <div style={{ marginBottom: '20px' }}>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
        
        <button
          onClick={() => fileInputRef.current?.click()}
          style={{
            background: '#3b82f6',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 24px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '16px',
          }}
        >
          <Upload size={16} />
          Pilih File PDF
        </button>

        {selectedFiles.length > 0 && (
          <div style={{ marginTop: '16px' }}>
            <h4 style={{
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '8px',
            }}>
              File yang dipilih ({selectedFiles.length}):
            </h4>
            {selectedFiles.map((file, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  background: '#f8fafc',
                  borderRadius: '6px',
                  marginBottom: '8px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <span style={{
                  fontSize: '13px',
                  color: '#374151',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}>
                  <FileText size={14} />
                  {file.name}
                </span>
                <button
                  onClick={() => removeFile(index)}
                  style={{
                    background: '#ef4444',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '4px 8px',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Button */}
      {selectedFiles.length > 0 && (
        <button
          onClick={handleUpload}
          disabled={isUploading}
          style={{
            background: isUploading ? '#9ca3af' : '#10b981',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 24px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: isUploading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '20px',
          }}
        >
          {isUploading ? (
            <>
              <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} />
              Menganalisis...
            </>
          ) : (
            <>
              <Upload size={16} />
              Mulai Analisis
            </>
          )}
        </button>
      )}

      {/* Progress Bar */}
      {isUploading && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{
            width: '100%',
            height: '8px',
            background: '#e5e7eb',
            borderRadius: '4px',
            overflow: 'hidden',
          }}>
            <div style={{
              width: `${uploadProgress}%`,
              height: '100%',
              background: '#3b82f6',
              transition: 'width 0.3s ease',
            }} />
          </div>
          <div style={{
            fontSize: '12px',
            color: '#6b7280',
            marginTop: '4px',
            textAlign: 'center',
          }}>
            {uploadProgress}% - {uploadProgress < 90 ? 'Mengupload dan menganalisis...' : 'Menyelesaikan...'}
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 16px',
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          marginBottom: '20px',
        }}>
          <AlertCircle size={16} color="#ef4444" />
          <span style={{ color: '#dc2626', fontSize: '14px' }}>{error}</span>
        </div>
      )}

      {/* Success Result */}
      {analysisResult && (
        <div style={{
          padding: '20px',
          background: '#f0fdf4',
          border: '1px solid #bbf7d0',
          borderRadius: '8px',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '16px',
          }}>
            <CheckCircle size={20} color="#10b981" />
            <h4 style={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#059669',
              margin: 0,
            }}>
              Analisis Berhasil!
            </h4>
          </div>
          
          <p style={{
            color: '#047857',
            fontSize: '14px',
            marginBottom: '16px',
          }}>
            {analysisResult.message}
          </p>

          <div style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
          }}>
            <button
              onClick={() => setShowSaveDialog(true)}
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
              <Save size={14} />
              Save Local
            </button>
            
            <button
              onClick={handleDownloadCSV}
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
              <Download size={14} />
              Download CSV
            </button>
            
            <span style={{
              fontSize: '12px',
              color: '#6b7280',
              padding: '8px 12px',
              background: '#ffffff',
              borderRadius: '6px',
              border: '1px solid #e5e7eb',
            }}>
              {analysisResult.records_count} records ditemukan
            </span>
          </div>
        </div>
      )}

      {/* Save Local Dialog */}
      {showSaveDialog && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '12px',
            padding: '24px',
            width: '90%',
            maxWidth: '400px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
          }}>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#1f2937',
              marginBottom: '20px',
              margin: '0 0 20px 0',
            }}>
              Save Analysis Result
            </h3>
            
            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '8px',
              }}>
                Nama File:
              </label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="Masukkan nama file (tanpa .csv)"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  fontSize: '14px',
                }}
                autoFocus
              />
            </div>
            
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end',
            }}>
              <button
                onClick={() => {
                  setShowSaveDialog(false);
                  setFilename('');
                }}
                style={{
                  background: '#6b7280',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: '500',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              
              <button
                onClick={handleSaveLocal}
                disabled={!filename.trim() || isSaving}
                style={{
                  background: isSaving ? '#9ca3af' : '#10b981',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: '500',
                  cursor: isSaving ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                {isSaving ? (
                  <>
                    <Loader size={14} style={{ animation: 'spin 1s linear infinite' }} />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={14} />
                    Save
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
