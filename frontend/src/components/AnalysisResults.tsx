import React, { useState } from 'react';
import { FinancialMetric } from '../services/api';
import { TrendingUp, TrendingDown, Minus, Filter, Download } from 'lucide-react';

interface AnalysisResultsProps {
  data: FinancialMetric[];
}

export const AnalysisResults: React.FC<AnalysisResultsProps> = ({ data }) => {
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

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

  // Group data by year
  const groupedData = years.reduce((acc, year) => {
    acc[year] = data.filter(item => item.tahun === year);
    return acc;
  }, {} as Record<number, FinancialMetric[]>);

  const exportToCSV = () => {
    const csvContent = [
      ['Tahun', 'Metrik', 'Nilai'],
      ...filteredData.map(item => [item.tahun, item.name, item.value])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `financial_analysis_${selectedYear === 'all' ? 'all' : selectedYear}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatValue = (value: number) => {
    if (value >= 1000000000) {
      return `${(value / 1000000000).toFixed(2)}M`;
    } else if (value >= 1000000) {
      return `${(value / 1000000).toFixed(2)}Jt`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(2)}K`;
    }
    return value.toString();
  };

  const getMetricCategory = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('asset') || lowerName.includes('lancar') || lowerName.includes('piutang') || lowerName.includes('persediaan')) {
      return 'likuiditas';
    } else if (lowerName.includes('kewajiban') || lowerName.includes('utang') || lowerName.includes('hutang')) {
      return 'solvabilitas';
    } else if (lowerName.includes('laba') || lowerName.includes('pendapatan') || lowerName.includes('revenue') || lowerName.includes('hpp')) {
      return 'profitabilitas';
    }
    return 'lainnya';
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'likuiditas': return '#3b82f6';
      case 'solvabilitas': return '#ef4444';
      case 'profitabilitas': return '#10b981';
      default: return '#6366f1';
    }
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
          Hasil Analisis Keuangan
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
        <input
          type="text"
          placeholder="Cari metrik..."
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

      {/* Results */}
      {filteredData.length > 0 ? (
        <div>
          {years.map(year => {
            const yearData = groupedData[year].filter(item => {
              const yearMatch = selectedYear === 'all' || year.toString() === selectedYear;
              const searchMatch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
              return yearMatch && searchMatch;
            });

            if (yearData.length === 0) return null;

            return (
              <div key={year} style={{ marginBottom: '24px' }}>
                <h4 style={{
                  fontSize: '18px',
                  fontWeight: '600',
                  color: '#1f2937',
                  marginBottom: '16px',
                  padding: '12px 16px',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                }}>
                  Tahun {year} - {yearData.length} metrik
                </h4>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: '16px',
                }}>
                  {yearData.map((item, index) => {
                    const category = getMetricCategory(item.name);
                    const categoryColor = getCategoryColor(category);
                    
                    return (
                      <div
                        key={index}
                        style={{
                          padding: '16px',
                          background: '#f8fafc',
                          borderRadius: '8px',
                          border: `2px solid ${categoryColor}`,
                          borderLeft: `6px solid ${categoryColor}`,
                        }}
                      >
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          marginBottom: '12px',
                        }}>
                          <h5 style={{
                            fontSize: '14px',
                            fontWeight: '600',
                            color: '#374151',
                            margin: 0,
                            lineHeight: '1.4',
                          }}>
                            {item.name}
                          </h5>
                          <span style={{
                            background: categoryColor,
                            color: '#ffffff',
                            fontSize: '10px',
                            fontWeight: '600',
                            padding: '2px 6px',
                            borderRadius: '8px',
                            textTransform: 'uppercase' as const,
                          }}>
                            {category}
                          </span>
                        </div>

                        <div style={{
                          fontSize: '24px',
                          fontWeight: '700',
                          color: categoryColor,
                          marginBottom: '8px',
                        }}>
                          {formatValue(item.value)}
                        </div>

                        <div style={{
                          fontSize: '12px',
                          color: '#6b7280',
                        }}>
                          Nilai: {item.value.toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: '#6b7280',
        }}>
          <p>Tidak ada data yang sesuai dengan filter yang dipilih.</p>
        </div>
      )}
    </div>
  );
};
