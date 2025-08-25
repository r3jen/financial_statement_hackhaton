import React, { useState } from 'react';
import { RatioDetailCard } from '../components/RatioDetailCard';
import { Button } from '../components/Button';

interface RatioCalculation {
  name: string;
  formula: string;
  currentValue: number;
  previousValue: number;
  unit: string;
  description: string;
  category: string;
}

const FinancialRatios: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const ratios: RatioCalculation[] = [
    {
      name: 'Current Ratio',
      formula: 'Aktiva Lancar / Kewajiban Lancar',
      currentValue: 2.5,
      previousValue: 2.2,
      unit: '',
      description: 'Mengukur kemampuan perusahaan membayar kewajiban jangka pendek',
      category: 'likuiditas'
    },
    {
      name: 'Quick Ratio',
      formula: '(Aktiva Lancar - Persediaan) / Kewajiban Lancar',
      currentValue: 1.8,
      previousValue: 1.6,
      unit: '',
      description: 'Mengukur kemampuan perusahaan membayar kewajiban tanpa persediaan',
      category: 'likuiditas'
    },
    {
      name: 'Debt to Equity',
      formula: 'Total Utang / Total Ekuitas',
      currentValue: 0.8,
      previousValue: 0.9,
      unit: '',
      description: 'Mengukur leverage keuangan perusahaan',
      category: 'solvabilitas'
    },
    {
      name: 'ROE',
      formula: 'Laba Bersih / Total Ekuitas',
      currentValue: 15.2,
      previousValue: 14.0,
      unit: '%',
      description: 'Mengukur pengembalian atas investasi pemegang saham',
      category: 'profitabilitas'
    },
    {
      name: 'ROA',
      formula: 'Laba Bersih / Total Aset',
      currentValue: 8.7,
      previousValue: 8.1,
      unit: '%',
      description: 'Mengukur efisiensi penggunaan aset',
      category: 'profitabilitas'
    },
    {
      name: 'Net Profit Margin',
      formula: 'Laba Bersih / Pendapatan',
      currentValue: 12.8,
      previousValue: 12.5,
      unit: '%',
      description: 'Mengukur margin laba bersih dari pendapatan',
      category: 'profitabilitas'
    }
  ];

  const categories = [
    { id: 'all', label: 'Semua' },
    { id: 'likuiditas', label: 'Likuiditas' },
    { id: 'solvabilitas', label: 'Solvabilitas' },
    { id: 'profitabilitas', label: 'Profitabilitas' }
  ];

  const filteredRatios = selectedCategory === 'all' 
    ? ratios 
    : ratios.filter(ratio => ratio.category === selectedCategory);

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

  const filterStyle: React.CSSProperties = {
    display: 'flex',
    gap: '12px',
    marginBottom: '32px',
    flexWrap: 'wrap' as const,
    justifyContent: 'center' as const,
  };

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '24px',
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>Rasio Keuangan</h1>
        <p style={subtitleStyle}>
          Analisis mendalam terhadap berbagai rasio keuangan perusahaan
        </p>
      </div>

      <div style={filterStyle}>
        {categories.map(category => (
          <Button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            style={{
              background: selectedCategory === category.id 
                ? '#3b82f6' 
                : '#ffffff',
              color: selectedCategory === category.id ? '#ffffff' : '#374151',
              border: selectedCategory === category.id 
                ? 'none' 
                : '1px solid #d1d5db',
            }}
          >
            {category.label}
          </Button>
        ))}
      </div>

      <div style={gridStyle}>
        {filteredRatios.map((ratio, index) => (
          <RatioDetailCard
            key={index}
            name={ratio.name}
            formula={ratio.formula}
            currentValue={ratio.currentValue}
            previousValue={ratio.previousValue}
            unit={ratio.unit}
            description={ratio.description}
            category={ratio.category}
          />
        ))}
      </div>
    </div>
  );
};

export default FinancialRatios;
