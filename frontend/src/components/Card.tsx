import React from 'react';
import { theme } from '../styles/theme';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
  const cardStyle: React.CSSProperties = {
    background: theme.elementStyling.cards.background,
    border: `1px solid ${theme.elementStyling.cards.border}`,
    borderRadius: theme.effects.borderRadius.card,
    boxShadow: theme.effects.shadows.card,
    padding: '20px',
    transition: 'all 0.3s ease',
    cursor: onClick ? 'pointer' : 'default',
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (onClick) {
      e.currentTarget.style.boxShadow = theme.effects.shadows.hoverCard;
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    if (onClick) {
      e.currentTarget.style.boxShadow = theme.effects.shadows.card;
    }
  };

  return (
    <div
      style={cardStyle}
      className={className}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
};
