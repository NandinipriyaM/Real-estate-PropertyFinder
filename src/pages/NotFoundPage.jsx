import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/app.css';

function NotFoundPage() {
  return (
    <div className="not-found-page">
      <h1>404</h1>
      <p>Page not found</p>
      <Link to="/" className="back-btn">Go Home</Link>
    </div>
  );
}

export default NotFoundPage;