import React from 'react';
import { Card } from '../components/Card';
import { FinancialRatioCard } from '../components/FinancialRatioCard';
import { FinancialChart } from '../components/FinancialChart';

const Dashboard: React.FC = () => {
  const ratioData = [
    {
      title: 'Current Ratio',
      value: 2.5,
      unit: '',
      change: 12.5,
      changeType: 'positive' as const,
      description: 'Kemampuan perusahaan membayar kewajiban jangka pendek',
      category: 'likuiditas'
    },
    {
      title: 'Debt to Equity',
      value: 0.8,
      unit: '',
      change: -5.2,
      changeType: 'negative' as const,
      description: 'Rasio utang terhadap ekuitas pemegang saham',
      category: 'solvabilitas'
    },
    {
      title: 'ROE',
      value: 15.2,
      unit: '%',
      change: 8.7,
      changeType: 'positive' as const,
      description: 'Return on Equity - Pengembalian atas ekuitas',
      category: 'profitabilitas'
    },
    {
      title: 'Net Profit Margin',
      value: 12.8,
      unit: '%',
      change: 2.1,
      changeType: 'positive' as const,
      description: 'Margin laba bersih dari pendapatan',
      category: 'profitabilitas'
    }
  ];

  const chartData = [
    { name: 'Jan', value: 2.1 },
    { name: 'Feb', value: 2.3 },
    { name: 'Mar', value: 2.2 },
    { name: 'Apr', value: 2.5 },
    { name: 'May', value: 2.4 },
    { name: 'Jun', value: 2.6 }
  ];

  const trendData = [
    { name: 'Q1', value: 14.2 },
    { name: 'Q2', value: 15.1 },
    { name: 'Q3', value: 15.8 },
    { name: 'Q4', value: 16.2 }
  ];

  const containerStyle: React.CSSProperties = {
    padding: '32px',
    background: '#f8fafc',
    minHeight: '100vh',
  };

  const headerStyle: React.CSSProperties = {
    marginBottom: '40px',
    textAlign: 'center' as const,
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: '12px',
  };

  const subtitleStyle: React.CSSProperties = {
    fontSize: '16px',
    color: '#64748b',
    fontWeight: '500',
  };

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '20px',
    marginBottom: '40px',
  };

  const chartGridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
    gap: '24px',
  };

  const statsContainerStyle: React.CSSProperties = {
    background: '#ffffff',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '32px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e2e8f0',
  };

  const statsTitleStyle: React.CSSProperties = {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '20px',
    textAlign: 'center' as const,
  };

  const statsGridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '20px',
  };

  const statItemStyle: React.CSSProperties = {
    textAlign: 'center' as const,
    padding: '16px',
    background: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  };

  const statValueStyle: React.CSSProperties = {
    fontSize: '24px',
    fontWeight: '700',
    color: '#3b82f6',
    marginBottom: '6px',
  };

  const statLabelStyle: React.CSSProperties = {
    fontSize: '13px',
    color: '#64748b',
    fontWeight: '500',
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>Dashboard Rasio Keuangan</h1>
        <p style={subtitleStyle}>
          Overview performa keuangan perusahaan bulan ini
        </p>
      </div>

      <div style={statsContainerStyle}>
        <h2 style={statsTitleStyle}>Ringkasan Cepat</h2>
        <div style={statsGridStyle}>
          <div style={statItemStyle}>
            <div style={statValueStyle}>4</div>
            <div style={statLabelStyle}>Total Rasio</div>
          </div>
          <div style={statItemStyle}>
            <div style={statValueStyle}>3</div>
            <div style={statLabelStyle}>Positif</div>
          </div>
          <div style={statItemStyle}>
            <div style={statValueStyle}>1</div>
            <div style={statLabelStyle}>Perlu Perhatian</div>
          </div>
          <div style={statItemStyle}>
            <div style={statValueStyle}>15.2%</div>
            <div style={statLabelStyle}>ROE Tertinggi</div>
          </div>
        </div>
      </div>

      <div style={gridStyle}>
        {ratioData.map((ratio, index) => (
          <FinancialRatioCard
            key={index}
            title={ratio.title}
            value={ratio.value}
            unit={ratio.unit}
            change={ratio.change}
            changeType={ratio.changeType}
            description={ratio.description}
            category={ratio.category}
          />
        ))}
      </div>

      <div style={chartGridStyle}>
        <FinancialChart
          data={chartData}
          type="line"
          title="Current Ratio Trend (6 Bulan)"
          height={350}
        />
        <FinancialChart
          data={trendData}
          type="bar"
          title="ROE Quarterly Performance"
          height={350}
        />
      </div>
    </div>
  );
};

export default Dashboard;
