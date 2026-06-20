import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  FilePlus, 
  History, 
  CheckSquare, 
  Users, 
  LogOut 
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    margin: '0.2rem 0.75rem',
    borderRadius: '8px',
    color: isActive ? '#ffffff' : '#94a3b8',
    backgroundColor: isActive ? 'var(--primary)' : 'transparent',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: isActive ? '600' : '500',
    transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
  });

  return (
    <aside className="sidebar">
      {/* Brand Header */}
      <div style={{
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        padding: '0 1.5rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        gap: '0.75rem'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--cta) 100%)',
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 'bold',
          fontSize: '1.1rem',
          boxShadow: '0 2px 8px rgba(124, 58, 237, 0.3)'
        }}>L</div>
        <div style={{ fontWeight: '700', fontSize: '1.1rem', letterSpacing: '0.5px' }}>
          LMS Portal
        </div>
      </div>

      {/* Navigation Links */}
      <nav style={{ flex: 1, padding: '1.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <NavLink to="/dashboard" style={linkStyle}>
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>

        {user?.role === 'employee' && (
          <>
            <NavLink to="/apply-leave" style={linkStyle}>
              <FilePlus size={18} />
              <span>Apply Leave</span>
            </NavLink>
            <NavLink to="/leave-history" style={linkStyle}>
              <History size={18} />
              <span>Leave History</span>
            </NavLink>
          </>
        )}

        {user?.role === 'admin' && (
          <>
            <NavLink to="/approvals" style={linkStyle}>
              <CheckSquare size={18} />
              <span>Leave Approvals</span>
            </NavLink>
            <NavLink to="/employees" style={linkStyle}>
              <Users size={18} />
              <span>Search Employees</span>
            </NavLink>
          </>
        )}
      </nav>

      {/* User Quick Info & Logout */}
      <div style={{
        padding: '1rem 1.5rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.name}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#a78bfa', textTransform: 'capitalize' }}>
            {user?.role}
          </span>
        </div>
        <button 
          onClick={handleLogout}
          className="btn btn-secondary btn-sm"
          style={{
            width: '100%',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            color: 'rgba(243, 244, 246, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}
        >
          <LogOut size={14} />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
