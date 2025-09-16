import React, { useState, useEffect } from 'react';
import { FinancialMetric } from '../services/api';
import { Download, Search, Filter, Edit2, Save, X, Check } from 'lucide-react';

interface EditableDataTableProps {
  data: FinancialMetric[];
  onDataUpdate?: (updatedData: FinancialMetric[]) => void;
}

interface EditingCell {
  index: number;
  field: 'name' | 'value';
  originalValue: string | number;
}

export const EditableDataTable: React.FC<EditableDataTableProps> = ({ data, onDataUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [editableData, setEditableData] = useState<FinancialMetric[]>(data);
  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [hasChanges, setHasChanges] = useState(false);
  const itemsPerPage = 20;

  useEffect(() => {
    setEditableData(data);
  }, [data]);

  if (!editableData || editableData.length === 0) {
    return null;
  }

  // Get unique years
  const years = Array.from(new Set(editableData.map(item => item.tahun))).sort((a, b) => b - a);
  
  // Filter data based on year and search
  const filteredData = editableData.filter(item => {
    const yearMatch = selectedYear === 'all' || item.tahun.toString() === selectedYear;
    const searchMatch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    return yearMatch && searchMatch;
  });

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = filteredData.slice(startIndex, endIndex);

  const startEdit = (globalIndex: number, field: 'name' | 'value') => {
    const originalValue = field === 'name' ? editableData[globalIndex].name : editableData[globalIndex].value;
    setEditingCell({ index: globalIndex, field, originalValue });
    setEditValue(originalValue.toString());
  };

  const cancelEdit = () => {
    setEditingCell(null);
    setEditValue('');
  };

  const saveEdit = () => {
    if (!editingCell) return;

    const newData = [...editableData];
    const { index, field } = editingCell;

    if (field === 'name') {
      newData[index].name = editValue;
    } else {
      // Validate numeric input for value
      const numericValue = parseFloat(editValue.replace(/[^\d.-]/g, ''));
      if (!isNaN(numericValue)) {
        newData[index].value = numericValue;
      }
    }

    setEditableData(newData);
    setHasChanges(true);
    setEditingCell(null);
    setEditValue('');

    // Notify parent component
    if (onDataUpdate) {
      onDataUpdate(newData);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      saveEdit();
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  };

  const exportToCSV = () => {
    const csvContent = [
      ['Tahun', 'Metrik', 'Nilai'],
      ...filteredData.map(item => [item.tahun, item.name, item.value])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `financial_data_edited_${selectedYear === 'all' ? 'all' : selectedYear}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatValue = (value: number) => {
    return value.toLocaleString('id-ID');
  };

  const resetChanges = () => {
    setEditableData(data);
    setHasChanges(false);
    setEditingCell(null);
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h3 style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#1f2937',
            margin: 0,
          }}>
            Data Keuangan
          </h3>
          <span style={{
            fontSize: '12px',
            color: '#059669',
            background: '#ecfdf5',
            padding: '4px 8px',
            borderRadius: '4px',
            border: '1px solid #a7f3d0',
          }}>
            ✏️ Dapat diedit
          </span>
          {hasChanges && (
            <span style={{
              fontSize: '12px',
              color: '#dc2626',
              background: '#fef2f2',
              padding: '4px 8px',
              borderRadius: '4px',
              border: '1px solid #fecaca',
            }}>
              • Ada perubahan
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {hasChanges && (
            <button
              onClick={resetChanges}
              style={{
                background: '#ef4444',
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
              <X size={14} />
              Reset
            </button>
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

      {/* Help Text */}
      <div style={{
        background: '#f0f9ff',
        border: '1px solid #bae6fd',
        borderRadius: '6px',
        padding: '12px',
        marginBottom: '20px',
        fontSize: '13px',
        color: '#0c4a6e',
      }}>
        💡 <strong>Cara edit:</strong> Klik pada nilai atau nama metrik untuk mengedit. 
        Tekan <kbd style={{background: '#e0e7ff', padding: '2px 6px', borderRadius: '3px'}}>Enter</kbd> untuk simpan, 
        <kbd style={{background: '#e0e7ff', padding: '2px 6px', borderRadius: '3px'}}>Escape</kbd> untuk batal.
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
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: '#9ca3af',
          }} />
          <input
            type="text"
            placeholder="Cari metrik..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: '8px 12px 8px 36px',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              fontSize: '14px',
              minWidth: '200px',
            }}
          />
        </div>

        <span style={{
          fontSize: '12px',
          color: '#6b7280',
          padding: '4px 8px',
          background: '#f3f4f6',
          borderRadius: '4px',
        }}>
          {filteredData.length} dari {editableData.length} records
        </span>
      </div>

      {/* Table */}
      <div style={{
        overflowX: 'auto',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
      }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '14px',
        }}>
          <thead>
            <tr style={{
              background: '#f9fafb',
              borderBottom: '1px solid #e5e7eb',
            }}>
              <th style={{
                padding: '12px 16px',
                textAlign: 'left',
                fontWeight: '600',
                color: '#374151',
                borderRight: '1px solid #e5e7eb',
                minWidth: '80px',
              }}>
                No
              </th>
              <th style={{
                padding: '12px 16px',
                textAlign: 'left',
                fontWeight: '600',
                color: '#374151',
                borderRight: '1px solid #e5e7eb',
                minWidth: '100px',
              }}>
                Tahun
              </th>
              <th style={{
                padding: '12px 16px',
                textAlign: 'left',
                fontWeight: '600',
                color: '#374151',
                borderRight: '1px solid #e5e7eb',
                minWidth: '300px',
              }}>
                Metrik
              </th>
              <th style={{
                padding: '12px 16px',
                textAlign: 'right',
                fontWeight: '600',
                color: '#374151',
                minWidth: '150px',
              }}>
                Nilai
              </th>
            </tr>
          </thead>
          <tbody>
            {currentData.map((item, index) => {
              const globalIndex = editableData.findIndex(d => d === item);
              return (
                <tr key={index} style={{
                  borderBottom: '1px solid #f3f4f6',
                  background: index % 2 === 0 ? '#ffffff' : '#f9fafb',
                }}>
                  <td style={{
                    padding: '12px 16px',
                    borderRight: '1px solid #e5e7eb',
                    color: '#6b7280',
                    fontSize: '13px',
                  }}>
                    {startIndex + index + 1}
                  </td>
                  <td style={{
                    padding: '12px 16px',
                    borderRight: '1px solid #e5e7eb',
                    fontWeight: '600',
                    color: '#1f2937',
                  }}>
                    {item.tahun}
                  </td>
                  <td style={{
                    padding: '8px 16px',
                    borderRight: '1px solid #e5e7eb',
                    color: '#374151',
                    lineHeight: '1.4',
                    position: 'relative',
                  }}>
                    {editingCell?.index === globalIndex && editingCell.field === 'name' ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={handleKeyPress}
                          autoFocus
                          style={{
                            padding: '6px 8px',
                            border: '2px solid #3b82f6',
                            borderRadius: '4px',
                            fontSize: '14px',
                            width: '100%',
                            background: '#ffffff',
                          }}
                        />
                        <button
                          onClick={saveEdit}
                          style={{
                            background: '#10b981',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                        >
                          <Check size={14} />
                        </button>
                        <button
                          onClick={cancelEdit}
                          style={{
                            background: '#ef4444',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => startEdit(globalIndex, 'name')}
                        style={{
                          cursor: 'pointer',
                          padding: '4px',
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          transition: 'background-color 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#f3f4f6';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <span>{item.name}</span>
                        <Edit2 size={12} color="#9ca3af" style={{ opacity: 0.7 }} />
                      </div>
                    )}
                  </td>
                  <td style={{
                    padding: '8px 16px',
                    textAlign: 'right',
                    fontWeight: '600',
                    color: '#059669',
                    fontFamily: 'monospace',
                    fontSize: '13px',
                  }}>
                    {editingCell?.index === globalIndex && editingCell.field === 'value' ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end' }}>
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={handleKeyPress}
                          autoFocus
                          style={{
                            padding: '6px 8px',
                            border: '2px solid #3b82f6',
                            borderRadius: '4px',
                            fontSize: '13px',
                            width: '120px',
                            textAlign: 'right',
                            fontFamily: 'monospace',
                            background: '#ffffff',
                          }}
                        />
                        <button
                          onClick={saveEdit}
                          style={{
                            background: '#10b981',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                        >
                          <Check size={14} />
                        </button>
                        <button
                          onClick={cancelEdit}
                          style={{
                            background: '#ef4444',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => startEdit(globalIndex, 'value')}
                        style={{
                          cursor: 'pointer',
                          padding: '4px',
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          justifyContent: 'flex-end',
                          transition: 'background-color 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#f3f4f6';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <Edit2 size={12} color="#9ca3af" style={{ opacity: 0.7 }} />
                        <span>{formatValue(item.value)}</span>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px',
          marginTop: '24px',
        }}>
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            style={{
              padding: '8px 12px',
              border: '1px solid #d1d5db',
              background: currentPage === 1 ? '#f3f4f6' : '#ffffff',
              color: currentPage === 1 ? '#9ca3af' : '#374151',
              borderRadius: '6px',
              cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
              fontSize: '13px',
            }}
          >
            Previous
          </button>

          <span style={{
            padding: '8px 12px',
            fontSize: '13px',
            color: '#6b7280',
          }}>
            Halaman {currentPage} dari {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            style={{
              padding: '8px 12px',
              border: '1px solid #d1d5db',
              background: currentPage === totalPages ? '#f3f4f6' : '#ffffff',
              color: currentPage === totalPages ? '#9ca3af' : '#374151',
              borderRadius: '6px',
              cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
              fontSize: '13px',
            }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};
