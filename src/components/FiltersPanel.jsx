import React, { useState, useEffect, useRef } from 'react';
import { usePropertyContext } from '../context/PropertyContext';
import BoundaryControls from './BoundaryControls';
import '../styles/filters.css';

function FiltersPanel() {
  const {
    filters,
    setFilters,
    applyFilters,
    filteredProperties,
    handleSaveSearch
  } = usePropertyContext();

  const [autocompleteResults, setAutocompleteResults] = useState([]);
  const [searchInput, setSearchInput] = useState(filters.location || '');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const autocompleteTimeout = useRef(null);

  useEffect(() => {
    setSearchInput(filters.location || '');
  }, [filters.location]);

  const handleAutocomplete = (value) => {
    setSearchInput(value);
    if (autocompleteTimeout.current) {
      clearTimeout(autocompleteTimeout.current);
    }

    if (value.length < 3) {
      setAutocompleteResults([]);
      setShowSuggestions(false);
      return;
    }

    autocompleteTimeout.current = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(value)}&format=json&limit=5`
        );
        const data = await response.json();
        setAutocompleteResults(data);
        setShowSuggestions(true);
      } catch (error) {
        console.error('Autocomplete error:', error);
      }
    }, 300);
  };

  const handleSuggestionSelect = (suggestion) => {
    setFilters({
      ...filters,
      location: suggestion.display_name,
      locationCoords: [parseFloat(suggestion.lon), parseFloat(suggestion.lat)]
    });
    setSearchInput(suggestion.display_name);
    setShowSuggestions(false);
    setAutocompleteResults([]);
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
  };

  return (
    <div className="filters-panel">
      <h2>Search Properties</h2>

      <div className="filter-group">
        <label>Location</label>
        <div className="autocomplete-wrapper">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => handleAutocomplete(e.target.value)}
            placeholder="Enter city or address..."
            data-testid="location-autocomplete"
            className="filter-input"
          />
          {showSuggestions && autocompleteResults.length > 0 && (
            <div className="autocomplete-suggestions">
              {autocompleteResults.map((result, index) => (
                <div
                  key={index}
                  className="autocomplete-suggestion"
                  data-testid={`autocomplete-suggestion-${index}`}
                  onClick={() => handleSuggestionSelect(result)}
                >
                  {result.display_name}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="filter-group">
        <label>Search Radius (km)</label>
        <input
          type="range"
          min="1"
          max="50"
          value={filters.radius}
          onChange={(e) => handleFilterChange('radius', parseInt(e.target.value))}
          data-testid="search-radius-slider"
          className="filter-range"
        />
        <span className="range-value">{filters.radius} km</span>
      </div>

      <div className="filter-group">
        <label>Price Range</label>
        <div className="filter-row">
          <input
            type="number"
            placeholder="Min"
            value={filters.priceMin}
            onChange={(e) => handleFilterChange('priceMin', e.target.value)}
            data-testid="price-min-input"
            className="filter-input small"
          />
          <span className="filter-separator">-</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.priceMax}
            onChange={(e) => handleFilterChange('priceMax', e.target.value)}
            data-testid="price-max-input"
            className="filter-input small"
          />
        </div>
      </div>

      <div className="filter-group">
        <label>Bedrooms</label>
        <select
          value={filters.bedrooms}
          onChange={(e) => handleFilterChange('bedrooms', e.target.value)}
          data-testid="bedrooms-select"
          className="filter-select"
        >
          <option value="">Any</option>
          <option value="1">1+</option>
          <option value="2">2+</option>
          <option value="3">3+</option>
          <option value="4">4+</option>
          <option value="5">5+</option>
        </select>
      </div>

      <BoundaryControls />

      <button
        onClick={applyFilters}
        data-testid="apply-filters-button"
        className="apply-filters-btn"
      >
        Apply Filters
      </button>

      <button
        onClick={handleSaveSearch}
        data-testid="save-search-button"
        className="save-search-btn"
        disabled={filteredProperties.length === 0}
      >
        Save This Search
      </button>

      <div className="results-count" data-testid="results-count">
        {filteredProperties.length} properties found
      </div>
    </div>
  );
}

export default FiltersPanel;