import React from 'react';
import '../styles/filters.css';

function SavedSearchCard({ search, onLoad, onDelete }) {
  return (
    <div className="saved-search-card" data-testid={`saved-search-${search.id}`}>
      <div className="search-info">
        <h3>{search.name}</h3>
        <p className="search-timestamp">
          {new Date(search.timestamp).toLocaleDateString()}
        </p>
        <div className="search-filters-summary">
          {search.filters.location && <span>📍 {search.filters.location}</span>}
          {search.filters.priceMin && <span>💰 Min: ${search.filters.priceMin}</span>}
          {search.filters.priceMax && <span>💰 Max: ${search.filters.priceMax}</span>}
          {search.filters.bedrooms && <span>🛏 {search.filters.bedrooms}+ beds</span>}
          <span>📊 {search.resultCount} results</span>
        </div>
      </div>
      <div className="search-actions">
        <button
          onClick={() => onLoad(search)}
          data-testid={`load-search-${search.id}`}
          className="load-search-btn"
        >
          Load
        </button>
        <button
          onClick={() => onDelete(search.id)}
          data-testid={`delete-search-${search.id}`}
          className="delete-search-btn"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default SavedSearchCard;