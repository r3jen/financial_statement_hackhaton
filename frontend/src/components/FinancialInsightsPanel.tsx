import React, { useState } from 'react';
import { financialAnalysisAPI, FinancialInsights, InsightsResponse } from '../services/api';

interface FinancialInsightsPanelProps {
  analysisData: any[];
  isVisible: boolean;
}

export const FinancialInsightsPanel: React.FC<FinancialInsightsPanelProps> = ({
  analysisData,
  isVisible
}) => {
  const [insights, setInsights] = useState<FinancialInsights | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasGenerated, setHasGenerated] = useState(false);

  const generateInsights = async () => {
    try {
      setIsLoading(true);
      setError(null);
      console.log('Generating insights for data:', analysisData);
      
      const response: InsightsResponse = await financialAnalysisAPI.generateFinancialInsights(analysisData);
      
      if (response.success) {
        setInsights(response.insights);
        setHasGenerated(true);
      } else {
        setError('Gagal menghasilkan insight keuangan');
      }
    } catch (err) {
      console.error('Error generating insights:', err);
      setError('Terjadi kesalahan saat menghasilkan insight. Pastikan backend berjalan dan API key Gemini tersedia.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isVisible) {
    return null;
  }

  const containerStyle: React.CSSProperties = {
    background: '#ffffff',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    marginTop: '24px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
  };

  const headerStyle: React.CSSProperties = {
    background: '#f8fafc',
    padding: '16px 20px',
    borderBottom: '1px solid #e5e7eb',
    borderRadius: '8px 8px 0 0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1f2937',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  };

  const buttonStyle: React.CSSProperties = {
    background: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 16px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'background-color 0.2s',
  };

  const contentStyle: React.CSSProperties = {
    padding: '20px',
  };

  const sectionStyle: React.CSSProperties = {
    marginBottom: '24px',
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  };

  const assessmentStyle: React.CSSProperties = {
    background: '#f0f9ff',
    border: '1px solid #0ea5e9',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '20px',
  };

  const getHealthScoreColor = (category: string) => {
    switch (category) {
      case 'EXCELLENT': return '#059669';
      case 'GOOD': return '#0d9488';
      case 'MODERATE': return '#d97706';
      case 'WEAK': return '#dc2626';
      case 'POOR': return '#991b1b';
      default: return '#6b7280';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return '#dc2626';
      case 'MEDIUM': return '#d97706';
      case 'LOW': return '#059669';
      default: return '#6b7280';
    }
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h3 style={titleStyle}>
          🤖 AI Financial Insights
        </h3>
        {!hasGenerated && (
          <button
            style={buttonStyle}
            onClick={generateInsights}
            disabled={isLoading}
            onMouseOver={(e) => {
              if (!isLoading) {
                (e.target as HTMLElement).style.backgroundColor = '#2563eb';
              }
            }}
            onMouseOut={(e) => {
              if (!isLoading) {
                (e.target as HTMLElement).style.backgroundColor = '#3b82f6';
              }
            }}
          >
            {isLoading ? (
              <>
                <span>⏳</span>
                Menganalisis...
              </>
            ) : (
              <>
                <span>✨</span>
                Generate Insights
              </>
            )}
          </button>
        )}
      </div>

      <div style={contentStyle}>
        {error && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #f87171',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '20px',
            color: '#dc2626',
          }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {isLoading && (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#6b7280',
          }}>
            <div style={{ fontSize: '24px', marginBottom: '16px' }}>🤖</div>
            <p>AI sedang menganalisis kondisi keuangan perusahaan...</p>
            <p style={{ fontSize: '14px' }}>Mohon tunggu beberapa saat</p>
          </div>
        )}

        {insights && (
          <div>
            {/* Overall Assessment */}
            <div style={assessmentStyle}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}>
                <h4 style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#0c4a6e',
                  margin: 0,
                }}>
                  📊 Penilaian Keseluruhan
                </h4>
                <div style={{
                  background: getHealthScoreColor(insights.overall_assessment.category),
                  color: 'white',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '600',
                }}>
                  {insights.overall_assessment.category} ({insights.overall_assessment.health_score})
                </div>
              </div>
              <p style={{
                color: '#0c4a6e',
                margin: 0,
                lineHeight: '1.5',
              }}>
                {insights.overall_assessment.executive_summary}
              </p>
            </div>

            {/* Key Strengths */}
            <div style={sectionStyle}>
              <h4 style={sectionTitleStyle}>
                💪 Kekuatan Utama
              </h4>
              <ul style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
              }}>
                {insights.key_strengths.map((strength, index) => (
                  <li key={index} style={{
                    background: '#f0fdf4',
                    border: '1px solid #16a34a',
                    borderRadius: '6px',
                    padding: '12px',
                    marginBottom: '8px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px',
                  }}>
                    <span style={{ color: '#16a34a', fontWeight: '600' }}>✓</span>
                    <span style={{ color: '#166534', fontSize: '14px', lineHeight: '1.5' }}>
                      {strength}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Areas of Concern */}
            <div style={sectionStyle}>
              <h4 style={sectionTitleStyle}>
                ⚠️ Area Perhatian
              </h4>
              <ul style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
              }}>
                {insights.areas_of_concern.map((concern, index) => (
                  <li key={index} style={{
                    background: '#fef3c7',
                    border: '1px solid #f59e0b',
                    borderRadius: '6px',
                    padding: '12px',
                    marginBottom: '8px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px',
                  }}>
                    <span style={{ color: '#f59e0b', fontWeight: '600' }}>!</span>
                    <span style={{ color: '#92400e', fontSize: '14px', lineHeight: '1.5' }}>
                      {concern}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Strategic Recommendations */}
            <div style={sectionStyle}>
              <h4 style={sectionTitleStyle}>
                🎯 Rekomendasi Strategis
              </h4>
              <div style={{
                display: 'grid',
                gap: '16px',
              }}>
                {insights.strategic_recommendations.map((rec, index) => (
                  <div key={index} style={{
                    background: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    padding: '16px',
                    borderLeft: `4px solid ${getPriorityColor(rec.priority)}`,
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px',
                    }}>
                      <span style={{
                        background: getPriorityColor(rec.priority),
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '600',
                      }}>
                        {rec.priority}
                      </span>
                      <span style={{
                        color: '#6b7280',
                        fontSize: '12px',
                      }}>
                        Timeline: {rec.timeline}
                      </span>
                    </div>
                    <h5 style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#1f2937',
                      margin: '0 0 8px 0',
                    }}>
                      {rec.action}
                    </h5>
                    <p style={{
                      fontSize: '13px',
                      color: '#6b7280',
                      margin: 0,
                      lineHeight: '1.4',
                    }}>
                      {rec.expected_impact}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Trends */}
            <div style={sectionStyle}>
              <h4 style={sectionTitleStyle}>
                📈 Tren Keuangan
              </h4>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '16px',
              }}>
                <div style={{
                  background: '#f0f9ff',
                  border: '1px solid #0ea5e9',
                  borderRadius: '8px',
                  padding: '16px',
                }}>
                  <h5 style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#0c4a6e',
                    margin: '0 0 8px 0',
                  }}>
                    Revenue Trend
                  </h5>
                  <p style={{
                    fontSize: '13px',
                    color: '#0c4a6e',
                    margin: 0,
                    lineHeight: '1.4',
                  }}>
                    {insights.financial_trends.revenue_trend}
                  </p>
                </div>
                <div style={{
                  background: '#f0f9ff',
                  border: '1px solid #0ea5e9',
                  borderRadius: '8px',
                  padding: '16px',
                }}>
                  <h5 style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#0c4a6e',
                    margin: '0 0 8px 0',
                  }}>
                    Profitability Trend
                  </h5>
                  <p style={{
                    fontSize: '13px',
                    color: '#0c4a6e',
                    margin: 0,
                    lineHeight: '1.4',
                  }}>
                    {insights.financial_trends.profitability_trend}
                  </p>
                </div>
                <div style={{
                  background: '#f0f9ff',
                  border: '1px solid #0ea5e9',
                  borderRadius: '8px',
                  padding: '16px',
                }}>
                  <h5 style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#0c4a6e',
                    margin: '0 0 8px 0',
                  }}>
                    Working Capital Trend
                  </h5>
                  <p style={{
                    fontSize: '13px',
                    color: '#0c4a6e',
                    margin: 0,
                    lineHeight: '1.4',
                  }}>
                    {insights.financial_trends.working_capital_trend}
                  </p>
                </div>
              </div>
            </div>

            {/* Risk Factors & Opportunities */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '20px',
            }}>
              <div>
                <h4 style={sectionTitleStyle}>
                  🚨 Faktor Risiko
                </h4>
                <ul style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                }}>
                  {insights.risk_factors.map((risk, index) => (
                    <li key={index} style={{
                      background: '#fef2f2',
                      border: '1px solid #f87171',
                      borderRadius: '6px',
                      padding: '12px',
                      marginBottom: '8px',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '8px',
                    }}>
                      <span style={{ color: '#dc2626', fontWeight: '600' }}>⚠</span>
                      <span style={{ color: '#991b1b', fontSize: '14px', lineHeight: '1.5' }}>
                        {risk}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 style={sectionTitleStyle}>
                  🚀 Peluang
                </h4>
                <ul style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                }}>
                  {insights.opportunities.map((opportunity, index) => (
                    <li key={index} style={{
                      background: '#ecfdf5',
                      border: '1px solid #6ee7b7',
                      borderRadius: '6px',
                      padding: '12px',
                      marginBottom: '8px',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '8px',
                    }}>
                      <span style={{ color: '#059669', fontWeight: '600' }}>💡</span>
                      <span style={{ color: '#047857', fontSize: '14px', lineHeight: '1.5' }}>
                        {opportunity}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Regenerate Button */}
            {hasGenerated && (
              <div style={{
                marginTop: '24px',
                textAlign: 'center',
                paddingTop: '20px',
                borderTop: '1px solid #e5e7eb',
              }}>
                <button
                  style={{
                    ...buttonStyle,
                    background: '#6b7280',
                  }}
                  onClick={generateInsights}
                  disabled={isLoading}
                  onMouseOver={(e) => {
                    if (!isLoading) {
                      (e.target as HTMLElement).style.backgroundColor = '#4b5563';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!isLoading) {
                      (e.target as HTMLElement).style.backgroundColor = '#6b7280';
                    }
                  }}
                >
                  <span>🔄</span>
                  Generate Ulang Insights
                </button>
              </div>
            )}
          </div>
        )}

        {!hasGenerated && !isLoading && !error && (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#6b7280',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🤖</div>
            <h4 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '8px',
            }}>
              AI Financial Insights
            </h4>
            <p style={{ marginBottom: '20px' }}>
              Dapatkan analisis mendalam tentang kondisi keuangan perusahaan menggunakan AI Gemini
            </p>
            <p style={{ fontSize: '14px', color: '#9ca3af' }}>
              Klik tombol "Generate Insights" untuk memulai analisis
            </p>
          </div>
        )}
      </div>
    </div>
  );
};