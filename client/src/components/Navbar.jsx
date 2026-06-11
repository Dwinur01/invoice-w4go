import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/dashboard':          'Dashboard',
  '/invoices':           'Invoice Management',
  '/invoices/create':    'Buat Invoice Baru',
  '/clients':            'Client Database',
  '/analytics':          'Financial Analytics',
  '/ai-chat':            'AI Chat Assistant',
  '/settings':           'Settings',
  '/blockchain/verify':  'Verifikasi Blockchain',
};

const getTitle = (pathname) => {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith('/invoices/') && pathname.endsWith('/edit')) return 'Edit Invoice';
  if (pathname.startsWith('/invoices/')) return 'Detail Invoice';
  return 'Invoice Agent';
};

const Navbar = ({ onMenuClick }) => {
  const location = useLocation();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('id-ID', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  return (
    <header className="navbar-premium">
      {/* Left: Hamburger + Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
        <button
          className="navbar-hamburger d-md-none"
          onClick={onMenuClick}
          aria-label="Toggle menu"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <rect y="2" width="18" height="2" rx="1" fill="currentColor"/>
            <rect y="8" width="14" height="2" rx="1" fill="currentColor"/>
            <rect y="14" width="18" height="2" rx="1" fill="currentColor"/>
          </svg>
        </button>

        <h5 className="navbar-page-title" style={{ margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {getTitle(location.pathname)}
        </h5>
      </div>

      {/* Right: Time + Verify + Network */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        {/* Real-time clock */}
        <div className="navbar-time d-none d-md-flex" style={{ flexDirection: 'column', alignItems: 'flex-end', gap: '1px', lineHeight: 1.2 }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            {formatTime(now)}
          </span>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
            {formatDate(now)}
          </span>
        </div>

        {/* Verify Button */}
        <Link
          to="/blockchain/verify"
          className="navbar-verify-btn d-none d-sm-flex"
        >
          <span>⛓️</span>
          <span>Verifikasi</span>
        </Link>

        {/* Network Badge */}
        <div className="navbar-network-badge">
          <div className="network-dot" />
          <span className="d-none d-md-inline">Somnia Live</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
