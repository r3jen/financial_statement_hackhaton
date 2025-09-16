import React, { useState, useEffect, useCallback } from 'react';
import { Download, ArrowLeft } from 'lucide-react';
import { financialAnalysisAPI, FinancialAnalysisResponse, FinancialMetric } from '../services/api';
import { FinancialAnalysisTable } from './FinancialAnalysisTable';
import { FinancialInsightsPanel } from './FinancialInsightsPanel';
import { EditableDataTable } from './EditableDataTable';

interface FileDataViewerProps {
  filename: string;
  onClose: () => void;
}

export const FileDataViewer: React.FC<FileDataViewerProps> = ({ filename, onClose }) => {
  const [data, setData] = useState<any[]>([]);
  const [financialMetrics, setFinancialMetrics] = useState<FinancialMetric[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisData, setAnalysisData] = useState<FinancialAnalysisResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const loadFileData = useCallback(async () => {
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
      
      // Convert to FinancialMetric format for EditableDataTable
      const metrics: FinancialMetric[] = [];
      
      rows.forEach((row, index) => {
        const itemName = row.name || row.Name || row['name'] || `Item ${index + 1}`;
        
        Object.keys(row).forEach(key => {
          // Skip name columns and process year columns
          if (key.toLowerCase() !== 'name' && key !== 'name' && key !== 'Name') {
            const year = parseInt(key) || new Date().getFullYear();
            const rawValue = row[key]?.toString() || '0';
            const value = parseFloat(rawValue.replace(/[^\d.-]/g, '')) || 0;
            
            // Only add if value is meaningful
            if (rawValue.trim() !== '' && !isNaN(value)) {
              metrics.push({
                tahun: year,
                name: itemName,
                value: value
              });
            }
          }
        });
      });
      
      console.log('📊 Converted metrics:', metrics.slice(0, 3)); // Debug log
      setFinancialMetrics(metrics);
    } catch (err) {
      console.error('Failed to load file data:', err);
      setError('Gagal memuat data dari file');
    } finally {
      setIsLoading(false);
    }
  }, [filename]);

  const runFinancialAnalysis = useCallback(async () => {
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
  }, [filename]);

  useEffect(() => {
    loadFileData();
    runFinancialAnalysis(); // Auto-run analysis when file loads
  }, [loadFileData, runFinancialAnalysis]);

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

      {/* Editable Data Table */}
      <EditableDataTable 
        data={financialMetrics}
        onDataUpdate={async (updatedData) => {
          setFinancialMetrics(updatedData);
          
          // Save updated data to backend
          try {
            const result = await financialAnalysisAPI.updateCSVData(filename, updatedData);
            if (result.success) {
              console.log('✅ Data berhasil disimpan:', result.message);
              // Re-run financial analysis with updated data
              await runFinancialAnalysis();
            }
          } catch (error) {
            console.error('❌ Gagal menyimpan data:', error);
            setError('Gagal menyimpan perubahan data. Pastikan backend berjalan.');
          }
        }}
      />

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
