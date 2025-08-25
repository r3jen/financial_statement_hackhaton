import React from 'react';
import { theme } from '../styles/theme';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  style?: React.CSSProperties;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  onClick, 
  disabled = false, 
  className = '',
  type = 'button',
  style = {}
}) => {
  const buttonStyle: React.CSSProperties = {
    background: disabled 
      ? theme.componentStates.button.disabled.background 
      : theme.componentStates.button.default.background,
    color: disabled 
      ? theme.componentStates.button.disabled.text 
      : theme.componentStates.button.default.text,
    border: theme.elementStyling.buttons.primary.border,
    borderRadius: theme.effects.borderRadius.button,
    padding: '12px 24px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s ease',
    outline: 'none',
    ...style, // Merge custom styles
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      e.currentTarget.style.background = theme.componentStates.button.hover.background;
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      e.currentTarget.style.background = theme.componentStates.button.default.background;
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
    if (!disabled) {
      e.currentTarget.style.outline = theme.componentStates.button.focus.outline;
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLButtonElement>) => {
    if (!disabled) {
      e.currentTarget.style.outline = 'none';
    }
  };

  return (
    <button
      type={type}
      style={buttonStyle}
      className={className}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      {children}
    </button>
  );
};
