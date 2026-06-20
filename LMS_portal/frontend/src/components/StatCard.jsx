import React from 'react';

const StatCard = ({ title, value, icon: Icon, colorClass, subtitle }) => {
  // Determine text and background colors based on type
  const colorMap = {
    primary: {
      bg: 'var(--primary-glow)',
      border: 'rgba(124, 58, 237, 0.15)',
      text: 'var(--primary)'
    },
    warning: {
      bg: 'var(--warning-bg)',
      border: 'rgba(217, 119, 6, 0.15)',
      text: 'var(--warning)'
    },
    success: {
      bg: 'var(--success-bg)',
      border: 'rgba(5, 150, 105, 0.15)',
      text: 'var(--success)'
    },
    danger: {
      bg: 'var(--danger-bg)',
      border: 'rgba(220, 38, 38, 0.15)',
      text: 'var(--danger)'
    },
    info: {
      bg: 'var(--info-bg)',
      border: 'rgba(37, 99, 235, 0.15)',
      text: 'var(--info)'
    }
  };

  const currentColors = colorMap[colorClass] || colorMap.primary;

  return (
    <div className="card" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '1.25rem 1.5rem',
      backgroundColor: 'var(--bg-card)',
      marginBottom: 0
    }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: '500' }}>
          {title}
        </span>
        <div className="stat-value mono">
          {value}
        </div>
        {subtitle && (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {subtitle}
          </span>
        )}
      </div>

      {Icon && (
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: currentColors.bg,
          border: `1px solid ${currentColors.border}`,
          color: currentColors.text
        }}>
          <Icon size={24} />
        </div>
      )}
    </div>
  );
};

export default StatCard;
