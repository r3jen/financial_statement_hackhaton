import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import FinancialRatios from './pages/FinancialRatios';
import { theme } from './styles/theme';
import './App.css';

function App() {
  const [activePage, setActivePage] = useState<string>('home');

  const appStyle: React.CSSProperties = {
    display: 'flex',
    minHeight: '100vh',
    background: '#fafafa',
  };

  const mainContentStyle: React.CSSProperties = {
    flex: 1,
    overflow: 'auto',
  };

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <Dashboard />;
      case 'ratios':
        return <FinancialRatios />;
      case 'charts':
        return <Dashboard />; // Sementara gunakan Dashboard
      case 'trends':
        return <FinancialRatios />; // Sementara gunakan FinancialRatios
      case 'settings':
        return (
          <div style={{ padding: '24px' }}>
            <h1 style={{
              fontSize: '28px',
              fontWeight: '700',
              color: theme.elementStyling.typography.title.color,
            }}>
              Pengaturan
            </h1>
            <p style={{
              fontSize: theme.elementStyling.typography.subtitle.fontSize,
              color: theme.elementStyling.typography.subtitle.color,
            }}>
              Halaman pengaturan akan tersedia segera.
            </p>
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <div style={appStyle}>
      <Sidebar 
        activeItem={activePage} 
        onItemClick={setActivePage} 
      />
      <main style={mainContentStyle}>
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
