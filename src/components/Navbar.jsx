import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/app.css';

function Navbar() {
  const location = useLocation();

  return (
    <nav className="navbar" data-testid="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-brand">
          🏠 PropertyFinder
        </Link>
        <div className="nav-links">
          <Link
            to="/"
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Properties
          </Link>
          <Link
            to="/saved-searches"
            className={`nav-link ${location.pathname === '/saved-searches' ? 'active' : ''}`}
          >
            Saved Searches
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;