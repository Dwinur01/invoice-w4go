import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { logout, user } = useAuth();

  return (
    <div 
      className={`d-flex flex-column flex-shrink-0 p-3 text-white bg-dark sidebar-container ${isOpen ? 'show' : ''}`} 
      style={{ width: '280px', minHeight: '100vh' }}
    >
      <div className="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-white text-decoration-none justify-content-between w-100">
        <span className="fs-4 fw-bold text-primary-gradient">💼 Invoice Agent</span>
        <button 
          className="btn btn-dark d-md-none border-0 p-1 rounded-circle" 
          onClick={onClose}
          title="Tutup Menu"
          style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          ✕
        </button>
      </div>
      <span className="text-muted small mb-4">Web4Go AI Workspace</span>
      <hr />
      <ul className="nav nav-pills flex-column mb-auto">
        <li className="nav-item">
          <NavLink to="/dashboard" className={({ isActive }) => `nav-link text-white d-flex align-items-center gap-2 py-2.5 px-3 rounded-3 mb-1 ${isActive ? 'active-gradient' : 'hover-overlay'}`}>
            <span>📊</span> Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink to="/invoices" className={({ isActive }) => `nav-link text-white d-flex align-items-center gap-2 py-2.5 px-3 rounded-3 mb-1 ${isActive ? 'active-gradient' : 'hover-overlay'}`}>
            <span>🧾</span> Invoice
          </NavLink>
        </li>
        <li>
          <NavLink to="/clients" className={({ isActive }) => `nav-link text-white d-flex align-items-center gap-2 py-2.5 px-3 rounded-3 mb-1 ${isActive ? 'active-gradient' : 'hover-overlay'}`}>
            <span>👥</span> Klien
          </NavLink>
        </li>
        <li>
          <NavLink to="/analytics" className={({ isActive }) => `nav-link text-white d-flex align-items-center gap-2 py-2.5 px-3 rounded-3 mb-1 ${isActive ? 'active-gradient' : 'hover-overlay'}`}>
            <span>📈</span> Analytics
          </NavLink>
        </li>
        <li>
          <NavLink to="/ai-chat" className={({ isActive }) => `nav-link text-white d-flex align-items-center gap-2 py-2.5 px-3 rounded-3 mb-1 ${isActive ? 'active-gradient' : 'hover-overlay'}`}>
            <span>💬</span> AI Chat
          </NavLink>
        </li>
        <li>
          <NavLink to="/settings" className={({ isActive }) => `nav-link text-white d-flex align-items-center gap-2 py-2.5 px-3 rounded-3 mb-1 ${isActive ? 'active-gradient' : 'hover-overlay'}`}>
            <span>⚙️</span> Settings
          </NavLink>
        </li>
      </ul>
      <hr />
      <div className="dropdown">
        <div className="d-flex align-items-center text-white text-decoration-none gap-2">
          <div className="avatar-circle">{user?.name?.charAt(0) || 'U'}</div>
          <div className="d-flex flex-column text-truncate" style={{ maxWidth: '140px' }}>
            <strong className="text-truncate">{user?.name}</strong>
            <span className="small text-muted text-capitalize">{user?.role}</span>
          </div>
          <button className="btn btn-sm btn-outline-danger ms-auto" onClick={logout} title="Logout">
            🚪
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
