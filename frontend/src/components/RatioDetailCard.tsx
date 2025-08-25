import React from 'react';

interface RatioDetailCardProps {
  name: string;
  formula: string;
  currentValue: number;
  previousValue: number;
  unit: string;
  description: string;
  category: string;
}

export const RatioDetailCard: React.FC<RatioDetailCardProps> = ({
  name,
  formula,
  currentValue,
  previousValue,
  unit,
  description,
  category
}) => {
  const cardStyle: React.CSSProperties = {
    background: '#ffffff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
    border: '1px solid #f1f5f9',
    transition: 'all 0.3s ease',
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1f2937',
    margin: 0,
  };

  const categoryBadgeStyle: React.CSSProperties = {
    background: category === 'likuiditas' ? '#3b82f6' :
               category === 'solvabilitas' ? '#ef4444' :
               category === 'profitabilitas' ? '#10b981' : '#6366f1',
    color: '#ffffff',
    fontSize: '11px',
    fontWeight: '600',
    padding: '6px 10px',
    borderRadius: '12px',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
  };

  const formulaStyle: React.CSSProperties = {
    fontSize: '13px',
    color: '#64748b',
    marginBottom: '20px',
    fontStyle: 'italic',
    background: '#f8fafc',
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  };

  const valuesContainerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    padding: '20px',
    background: '#f8fafc',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
  };

  const currentValueStyle: React.CSSProperties = {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: '6px',
  };

  const currentLabelStyle: React.CSSProperties = {
    fontSize: '13px',
    color: '#64748b',
  };

  const changeSectionStyle: React.CSSProperties = {
    textAlign: 'center' as const,
  };

  const changeValueStyle: React.CSSProperties = {
    fontSize: '18px',
    fontWeight: '600',
    color: currentValue > previousValue ? '#10b981' : 
           currentValue < previousValue ? '#ef4444' : '#64748b',
    marginBottom: '6px',
  };

  const previousValueStyle: React.CSSProperties = {
    fontSize: '13px',
    color: '#64748b',
  };

  const descriptionStyle: React.CSSProperties = {
    fontSize: '14px',
    color: '#4b5563',
    lineHeight: '1.6',
    margin: 0,
  };

  const getChangeIcon = () => {
    if (currentValue > previousValue) return '↗';
    if (currentValue < previousValue) return '↘';
    return '→';
  };

  const getChangeText = () => {
    if (currentValue === previousValue) return 'Tidak ada perubahan';
    const change = Math.abs(currentValue - previousValue);
    return `${getChangeIcon()} ${change.toFixed(1)}${unit}`;
  };

  return (
    <div style={cardStyle}>
      <div style={headerStyle}>
        <h3 style={titleStyle}>{name}</h3>
        <span style={categoryBadgeStyle}>{category}</span>
      </div>
      
      <p style={formulaStyle}>{formula}</p>
      
      <div style={valuesContainerStyle}>
        <div>
          <div style={currentValueStyle}>
            {currentValue.toLocaleString()}{unit}
          </div>
          <div style={currentLabelStyle}>Saat ini</div>
        </div>
        
        <div style={changeSectionStyle}>
          <div style={changeValueStyle}>
            {getChangeText()}
          </div>
          <div style={previousValueStyle}>
            Sebelumnya: {previousValue.toLocaleString()}{unit}
          </div>
        </div>
      </div>
      
      <p style={descriptionStyle}>{description}</p>
    </div>
  );
};
