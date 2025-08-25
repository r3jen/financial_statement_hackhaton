import React from 'react';
import { theme } from '../styles/theme';
import { BarChart3, TrendingUp, Calculator, Settings, Home } from 'lucide-react';

interface SidebarProps {
  activeItem?: string;
  onItemClick?: (item: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeItem = 'home', onItemClick }) => {
  const sidebarStyle: React.CSSProperties = {
    background: theme.elementStyling.navigation.sidebar.background,
    width: '250px',
    height: '100vh',
    padding: '20px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  };

  const menuItems = [
    { id: 'home', label: 'Beranda', icon: Home },
    { id: 'ratios', label: 'Rasio Keuangan', icon: Calculator },
    { id: 'charts', label: 'Grafik', icon: BarChart3 },
    { id: 'trends', label: 'Tren', icon: TrendingUp },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  const getItemStyle = (itemId: string): React.CSSProperties => {
    const isActive = activeItem === itemId;
    return {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '16px 20px',
      margin: '0 10px',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      background: isActive 
        ? theme.elementStyling.navigation.sidebar.active.background 
        : 'transparent',
      color: isActive 
        ? theme.elementStyling.navigation.sidebar.active.icon 
        : theme.elementStyling.navigation.sidebar.icon,
    };
  };

  const handleItemClick = (itemId: string) => {
    if (onItemClick) {
      onItemClick(itemId);
    }
  };

  return (
    <div style={sidebarStyle}>
      <div style={{ 
        padding: '0 20px 20px', 
        borderBottom: '1px solid #333',
        marginBottom: '20px'
      }}>
        <h2 style={{ 
          color: '#ffffff', 
          fontSize: '20px', 
          fontWeight: '600',
          margin: 0
        }}>
          Financial Ratio
        </h2>
      </div>
      
      {menuItems.map((item) => {
        const IconComponent = item.icon;
        return (
          <div
            key={item.id}
            style={getItemStyle(item.id)}
            onClick={() => handleItemClick(item.id)}
            onMouseEnter={(e) => {
              if (activeItem !== item.id) {
                e.currentTarget.style.background = theme.elementStyling.navigation.sidebar.hover.background;
                e.currentTarget.style.color = theme.elementStyling.navigation.sidebar.hover.icon;
              }
            }}
            onMouseLeave={(e) => {
              if (activeItem !== item.id) {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = theme.elementStyling.navigation.sidebar.icon;
              }
            }}
          >
            <IconComponent size={20} />
            <span style={{ fontSize: '14px', fontWeight: '500' }}>
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};
