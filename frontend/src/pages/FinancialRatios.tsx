import React, { useState, useEffect } from 'react';
import { PDFUploader } from '../components/PDFUploader';
import { ResultsFileList } from '../components/ResultsFileList';
import { FileDataViewer } from '../components/FileDataViewer';
import { financialAnalysisAPI, FinancialMetric } from '../services/api';

const FinancialRatios: React.FC = () => {
  const [analysisData, setAnalysisData] = useState<any[]>([]);
  const [yearsAnalyzed, setYearsAnalyzed] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasData, setHasData] = useState(false);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);

  // Load sample data on component mount
  useEffect(() => {
    loadSampleData();
  }, []);

  const loadSampleData = async () => {
    try {
      setIsLoading(true);
      const sampleData = await financialAnalysisAPI.getSampleData();
      setAnalysisData(sampleData);
      setHasData(true);
      setError(null);
    } catch (err) {
      console.error('Failed to load sample data:', err);
      setError('Gagal memuat data sample. Pastikan backend berjalan.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalysisComplete = (data: any[], pivotData?: any[], years?: number[]) => {
    setAnalysisData(data);
    if (years) setYearsAnalyzed(years);
    setHasData(true);
    setError(null);
  };

  const handleFileSelect = (filename: string) => {
    setSelectedFile(filename);
  };

  const handleCloseFileViewer = () => {
    setSelectedFile(null);
  };

  const containerStyle: React.CSSProperties = {
    padding: '32px',
    background: '#f8fafc',
    minHeight: '100vh',
  };

  const headerStyle: React.CSSProperties = {
    marginBottom: '32px',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: '8px',
  };

  const subtitleStyle: React.CSSProperties = {
    fontSize: '16px',
    color: '#64748b',
    marginBottom: '24px',
  };

  const emptyStateStyle: React.CSSProperties = {
    textAlign: 'center' as const,
    padding: '80px 20px',
    color: '#64748b',
  };

  const emptyTitleStyle: React.CSSProperties = {
    fontSize: '24px',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '16px',
  };

  const emptyDescriptionStyle: React.CSSProperties = {
    fontSize: '16px',
    color: '#6b7280',
    marginBottom: '32px',
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>Rasio Keuangan</h1>
        <p style={subtitleStyle}>
          Analisis mendalam terhadap berbagai rasio keuangan perusahaan menggunakan AI
        </p>
      </div>

      {/* PDF Uploader */}
      <PDFUploader onAnalysisComplete={handleAnalysisComplete} />

      {/* Results File List */}
      <ResultsFileList onFileSelect={handleFileSelect} />

      {/* File Data Viewer */}
      {selectedFile && (
        <FileDataViewer 
          filename={selectedFile} 
          onClose={handleCloseFileViewer} 
        />
      )}

      {/* Empty State */}
      {!hasData && (
        <div style={emptyStateStyle}>
          <div style={{
            fontSize: '64px',
            marginBottom: '24px',
            opacity: '0.5',
          }}>
            📊
          </div>
          <h2 style={emptyTitleStyle}>Belum Ada Data Analisis</h2>
                    <p style={emptyDescriptionStyle}>
            Upload dokumen keuangan (PDF) untuk memulai analisis rasio keuangan menggunakan AI.
          </p>
        </div>
      )}
    </div>
  );
};

export default FinancialRatios;
