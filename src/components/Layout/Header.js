import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import './Header.css';

const Header = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };


  return (
    <header className="header">
      <div className="header-container">
        <div className="header-brand">
          <div className="logo">
            <span className="logo-icon">🔔</span>
            <span className="logo-text">GateBell</span>
          </div>
          <div className="tagline">Gated Community Management</div>
        </div>
        
        {user && (
          <div className="header-user">
            <button className="logout-btn" onClick={handleLogout}>
              <span className="logout-icon">🚪</span>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
