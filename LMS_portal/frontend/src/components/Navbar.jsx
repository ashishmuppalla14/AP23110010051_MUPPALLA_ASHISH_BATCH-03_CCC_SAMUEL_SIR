import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Calendar } from 'lucide-react';

const Navbar = () => {
  const { user } = useContext(AuthContext);

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <header className="navbar">
      {/* Date display */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
        <Calendar size={16} />
        <span style={{ fontSize: '0.85rem', fontWeight: '500' }}>{formatDate(new Date())}</span>
      </div>

      {/* User Info / Profile Info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-main)' }}>
            {user?.name}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
            ID: <span className="mono">{user?._id?.slice(-6) || 'N/A'}</span> • {user?.role}
          </span>
        </div>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          backgroundColor: 'var(--primary-glow)',
          border: '1.5px solid var(--primary)',
          color: 'var(--primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: '700',
          fontSize: '1rem'
        }}>
          {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
