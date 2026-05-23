import React from 'react';
import '../styles/app.css';

function LoadingSpinner() {
  return (
    <div className="loading-spinner">
      <div className="spinner" />
      <p>Loading...</p>
    </div>
  );
}

export default LoadingSpinner;