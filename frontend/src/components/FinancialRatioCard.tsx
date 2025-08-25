import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface FinancialRatioCardProps {
  title: string;
  value: number;
  unit: string;
  change: number;
  changeType: 'positive' | 'negative' | 'neutral';
  description?: string;
  category?: string;
}

export const FinancialRatioCard: React.FC<FinancialRatioCardProps> = ({
  title,
  value,
  unit,
  change,
  changeType,
  description,
  category = 'default'
}) => {
  const cardStyle: React.CSSProperties = {
    background: '#ffffff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
    transition: 'all 0.3s ease',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: '100px',
    border: '1px solid #f1f5f9',
  };

  const leftSectionStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '14px',
    fontWeight: '500',
    color: '#64748b',
    margin: 0,
  };

  const valueStyle: React.CSSProperties = {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1e293b',
    margin: 0,
  };

  const rightSectionStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '12px',
  };

  const changeStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '16px',
    fontWeight: '600',
    color: changeType === 'positive' ? '#f97316' : 
           changeType === 'negative' ? '#ef4444' : 
           '#64748b',
  };

  const miniChartStyle: React.CSSProperties = {
    width: '60px',
    height: '30px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  const getChangeIcon = () => {
    switch (changeType) {
      case 'positive':
        return <TrendingUp size={16} color="#f97316" />;
      case 'negative':
        return <TrendingDown size={16} color="#ef4444" />;
      default:
        return <Minus size={16} color="#64748b" />;
    }
  };

  const getChangeText = () => {
    if (changeType === 'neutral') return '0%';
    const changeText = change > 0 ? `+${change}` : change.toString();
    return `${changeText}%`;
  };

  const renderMiniChart = () => {
    if (changeType === 'positive') {
      return (
        <svg width="60" height="30" viewBox="0 0 60 30">
          <path
            d="M5 25 Q15 20 25 22 Q35 24 45 18 Q55 12 55 5"
            stroke="#f97316"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="55" cy="5" r="3" fill="#f97316" />
        </svg>
      );
    } else if (changeType === 'negative') {
      return (
        <svg width="60" height="30" viewBox="0 0 60 30">
          <path
            d="M5 5 Q15 10 25 8 Q35 6 45 12 Q55 18 55 25"
            stroke="#ef4444"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="55" cy="25" r="3" fill="#ef4444" />
        </svg>
      );
    } else {
      return (
        <svg width="60" height="30" viewBox="0 0 60 30">
          <path
            d="M5 15 Q15 15 25 15 Q35 15 45 15 Q55 15 55 15"
            stroke="#64748b"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="55" cy="15" r="3" fill="#64748b" />
        </svg>
      );
    }
  };

  return (
    <div style={cardStyle}>
      <div style={leftSectionStyle}>
        <h4 style={titleStyle}>{title}</h4>
        <div style={valueStyle}>
          {value.toLocaleString()}{unit}
        </div>
      </div>
      
      <div style={rightSectionStyle}>
        <div style={changeStyle}>
          {getChangeIcon()}
          {getChangeText()}
        </div>
        <div style={miniChartStyle}>
          {renderMiniChart()}
        </div>
      </div>
    </div>
  );
};
