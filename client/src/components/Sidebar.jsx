import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard',  icon: '📊', label: 'Dashboard' },
  { to: '/invoices',   icon: '🧾', label: 'Invoice' },
  { to: '/clients',    icon: '👥', label: 'Klien' },
  { to: '/analytics',  icon: '📈', label: 'Analytics' },
  { to: '/ai-chat',    icon: '💬', label: 'AI Chat' },
];

const NAV_BOTTOM = [
  { to: '/settings',            icon: '⚙️', label: 'Settings' },
  { to: '/blockchain/verify',   icon: '⛓️', label: 'Verifikasi' },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { logout, user } = useAuth();

  const initial = (user?.name || 'U').charAt(0).toUpperCase();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div className="sidebar-overlay d-md-none" onClick={onClose} />
      )}

      <aside className={`sidebar-container ${isOpen ? 'show' : ''}`}>
        {/* Aurora Background Effects */}
        <div className="sidebar-aurora" />
        <div className="sidebar-aurora-2" />

        {/* ── Logo Area ── */}
        <div style={{
          padding: '20px 16px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
          zIndex: 1,
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
              <span style={{ fontSize: '1.3rem' }}>🧾</span>
              <span className="sidebar-logo">Invoice Agent</span>
            </div>
            <span className="sidebar-subtitle">by Web4Go</span>
          </div>
          <button
            className="sidebar-close-btn d-md-none"
            onClick={onClose}
            aria-label="Tutup menu"
          >
            ✕
          </button>
        </div>

        <div className="sidebar-divider" style={{ margin: '0 16px 12px' }} />

        {/* ── Main Navigation ── */}
        <nav style={{ flex: 1, padding: '0 10px', position: 'relative', zIndex: 1 }}>
          <span className="sidebar-section-label" style={{ display: 'block', marginBottom: '6px' }}>
            Menu Utama
          </span>

          {NAV_ITEMS.map((item, idx) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `sidebar-nav-item ${isActive ? 'active' : ''}`
              }
              style={{ animationDelay: `${idx * 0.07}s` }}
              onClick={() => window.innerWidth < 768 && onClose && onClose()}
            >
              <span className="sidebar-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}

          <div className="sidebar-divider" style={{ margin: '12px 2px' }} />

          <span className="sidebar-section-label" style={{ display: 'block', marginBottom: '6px' }}>
            Utilitas
          </span>

          {NAV_BOTTOM.map((item, idx) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `sidebar-nav-item ${isActive ? 'active' : ''}`
              }
              style={{ animationDelay: `${(NAV_ITEMS.length + idx) * 0.07}s` }}
              onClick={() => window.innerWidth < 768 && onClose && onClose()}
            >
              <span className="sidebar-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* ── Bottom: User + Network ── */}
        <div style={{ padding: '10px', position: 'relative', zIndex: 1 }}>
          {/* Network Indicator */}
          <div className="network-indicator" style={{ marginBottom: '10px' }}>
            <div className="network-dot" />
            <span>Somnia Testnet</span>
          </div>

          {/* User Profile */}
          <div className="sidebar-user-section">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="sidebar-avatar">{initial}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="sidebar-user-name" style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {user?.name || 'User'}
                </div>
                <div className="sidebar-user-role">{user?.role || 'member'}</div>
              </div>
              <button
                className="sidebar-logout-btn"
                onClick={logout}
                title="Logout"
                aria-label="Logout"
              >
                🚪
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
