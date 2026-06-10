import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = ({ onMenuClick }) => {
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard':
        return 'Dashboard';
      case '/invoices':
        return 'Invoice Management';
      case '/invoices/create':
        return 'Buat Invoice Baru';
      case '/clients':
        return 'Client Database';
      case '/analytics':
        return 'Financial Analytics';
      case '/ai-chat':
        return 'AI Chat Assistant';
      case '/settings':
        return 'Settings';
      default:
        if (location.pathname.startsWith('/invoices/') && location.pathname.endsWith('/edit')) {
          return 'Edit Invoice';
        }
        if (location.pathname.startsWith('/invoices/')) {
          return 'Detail Invoice';
        }
        return 'Invoice Agent';
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom px-4 py-3 shadow-sm">
      <div className="container-fluid p-0">
        <div className="d-flex align-items-center gap-2">
          {/* Hamburger Menu Toggle for Mobile */}
          <button 
            type="button" 
            className="btn btn-outline-secondary d-md-none p-2 border-0 me-2" 
            onClick={onMenuClick}
            title="Menu"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"/>
            </svg>
          </button>
          <h4 className="m-0 fw-bold text-dark">{getPageTitle()}</h4>
        </div>
        
        <div className="ms-auto d-flex align-items-center gap-3">
          <Link to="/blockchain/verify" className="btn btn-sm btn-outline-success d-none d-sm-flex align-items-center gap-2">
            <span>⛓️</span> Verifikasi Invoice Publik
          </Link>
          <div className="vertical-divider d-none d-sm-block"></div>
          <span className="text-muted small d-none d-md-inline">
            Status Jaringan: <span className="badge bg-success-subtle text-success">Somnia Shannon Testnet</span>
          </span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
