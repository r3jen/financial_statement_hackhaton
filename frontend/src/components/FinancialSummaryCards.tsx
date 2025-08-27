import React from 'react';
import { Card } from './Card';
import { TrendingUp, TrendingDown, DollarSign, Activity, BarChart3, PieChart } from 'lucide-react';

interface FinancialSummaryCardsProps {
  analysisData: any[];
  columns: string[];
}

export const FinancialSummaryCards: React.FC<FinancialSummaryCardsProps> = ({
  analysisData,
  columns
}) => {
  // Parse data menjadi sections
  const parseAnalysisData = () => {
    const sections = {
      financial_highlight: [] as any[],
      financial_ratio: [] as any[],
      wi_cycle: [] as any[]
    };

    let currentSection = 'financial_highlight';
    
    for (const row of analysisData) {
      const highlight = row['FINANCIAL HIGHLIGHT'] || '';
      
      if (highlight === 'FINANCIAL RATIO') {
        currentSection = 'financial_ratio';
        continue;
      } else if (highlight === 'WI CYCLE') {
        currentSection = 'wi_cycle';
        continue;
      } else if (highlight === '') {
        continue;
      }
      
      sections[currentSection as keyof typeof sections].push(row);
    }
    
    return sections;
  };

  const sections = parseAnalysisData();
  
  // Get year columns (excluding FINANCIAL HIGHLIGHT and % columns)
  const yearColumns = columns.filter(col => 
    col !== 'FINANCIAL HIGHLIGHT' && 
    col !== '%' && 
    col.startsWith('Dec-')
  );

  const formatValue = (value: string | number): string => {
    if (!value || value === '') return '-';
    
    const numStr = value.toString();
    // Check if it's already formatted with % or contains decimal
    if (numStr.includes('%') || numStr.includes('.')) {
      return numStr;
    }
    
    const num = parseFloat(numStr);
    if (isNaN(num)) return numStr;
    
    // Format large numbers
    if (num >= 1e9) {
      return `${(num / 1e9).toFixed(2)}B`;
    } else if (num >= 1e6) {
      return `${(num / 1e6).toFixed(2)}M`;
    } else if (num >= 1e3) {
      return `${(num / 1e3).toFixed(2)}K`;
    }
    
    return num.toLocaleString('id-ID');
  };

  const getIcon = (name: string, section: string) => {
    if (section === 'financial_highlight') {
      if (name.toLowerCase().includes('sales') || name.toLowerCase().includes('revenue')) {
        return <DollarSign size={20} />;
      } else if (name.toLowerCase().includes('profit') || name.toLowerCase().includes('income')) {
        return <TrendingUp size={20} />;
      } else {
        return <BarChart3 size={20} />;
      }
    } else if (section === 'financial_ratio') {
      if (name.toLowerCase().includes('growth')) {
        return <TrendingUp size={20} />;
      } else if (name.toLowerCase().includes('ratio')) {
        return <PieChart size={20} />;
      } else {
        return <Activity size={20} />;
      }
    } else {
      return <Activity size={20} />;
    }
  };

  const getIconColor = (name: string, value: string) => {
    if (name.toLowerCase().includes('growth')) {
      const numValue = parseFloat(value.replace(/[^\d.-]/g, ''));
      return numValue >= 0 ? '#10b981' : '#ef4444';
    }
    return '#3b82f6';
  };

  const SectionCard: React.FC<{
    title: string;
    data: any[];
    sectionKey: string;
    icon: React.ReactNode;
    gradient: string;
  }> = ({ title, data, sectionKey, icon, gradient }) => (
    <Card>
      <div style={{
        marginBottom: '20px',
        paddingBottom: '16px',
        borderBottom: '1px solid #e5e7eb',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '8px',
        }}>
          <div style={{
            background: gradient,
            padding: '8px',
            borderRadius: '8px',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {icon}
          </div>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#1f2937',
            margin: 0,
          }}>
            {title}
          </h3>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '16px',
      }}>
        {data.map((item, index) => {
          const name = item['FINANCIAL HIGHLIGHT'] || '';
          const latestYear = yearColumns[yearColumns.length - 1];
          const latestValue = item[latestYear] || '';
          const percentage = item['%'] || '';
          
          return (
            <div
              key={index}
              style={{
                background: '#ffffff',
                border: '1px solid #f1f5f9',
                borderRadius: '8px',
                padding: '16px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.05)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                marginBottom: '12px',
              }}>
                <div style={{
                  color: getIconColor(name, latestValue),
                  marginTop: '2px',
                }}>
                  {getIcon(name, sectionKey)}
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    margin: '0 0 4px 0',
                    lineHeight: '1.4',
                  }}>
                    {name}
                  </h4>
                </div>
              </div>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}>
                <div style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1f2937',
                  fontFamily: 'monospace',
                }}>
                  {formatValue(latestValue)}
                </div>
                
                {percentage && percentage !== '' && (
                  <div style={{
                    fontSize: '12px',
                    color: '#6b7280',
                    background: '#f3f4f6',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    display: 'inline-block',
                    width: 'fit-content',
                  }}>
                    {percentage} of Sales
                  </div>
                )}

                {yearColumns.length > 1 && (
                  <div style={{
                    display: 'flex',
                    gap: '12px',
                    fontSize: '12px',
                    color: '#6b7280',
                    marginTop: '4px',
                  }}>
                    {yearColumns.slice(0, -1).map(year => (
                      <div key={year}>
                        <span style={{ fontWeight: '500' }}>{year.replace('Dec-', '')}:</span>
                        <span style={{ marginLeft: '4px' }}>{formatValue(item[year] || '')}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );

  if (!analysisData || analysisData.length === 0) {
    return null;
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '24px',
      marginTop: '24px',
    }}>
      {/* Financial Highlights */}
      {sections.financial_highlight.length > 0 && (
        <SectionCard
          title="Financial Highlights"
          data={sections.financial_highlight}
          sectionKey="financial_highlight"
          icon={<DollarSign size={20} />}
          gradient="linear-gradient(135deg, #10b981 0%, #059669 100%)"
        />
      )}

      {/* Financial Ratios */}
      {sections.financial_ratio.length > 0 && (
        <SectionCard
          title="Financial Ratios"
          data={sections.financial_ratio}
          sectionKey="financial_ratio"
          icon={<BarChart3 size={20} />}
          gradient="linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)"
        />
      )}

      {/* Working Capital Cycle */}
      {sections.wi_cycle.length > 0 && (
        <SectionCard
          title="Working Capital Cycle"
          data={sections.wi_cycle}
          sectionKey="wi_cycle"
          icon={<Activity size={20} />}
          gradient="linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)"
        />
      )}
    </div>
  );
};
