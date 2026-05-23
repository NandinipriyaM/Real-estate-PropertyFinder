import React from 'react';
import { usePropertyContext } from '../context/PropertyContext';
import MapView from '../components/MapView';
import PropertyCard from '../components/PropertyCard';
import FiltersPanel from '../components/FiltersPanel';
import '../styles/app.css';

function PropertiesPage() {
  const {
    filteredProperties,
    selectedProperty,
    setSelectedProperty,
    setMapCenter
  } = usePropertyContext();

  const handlePropertyClick = (property) => {
    setSelectedProperty(property);
    setMapCenter([property.longitude, property.latitude]);
  };

  return (
    <div className="properties-page">
      <div className="filters-sidebar">
        <FiltersPanel />
      </div>
      <div className="content-area">
        <div className="map-section">
          <MapView />
        </div>
        <div className="property-list-section" data-testid="properties-container">
          <div className="view-controls">
            <button
              data-testid="view-toggle"
              onClick={() => {}}
              className="view-toggle-btn"
            >
              Grid View
            </button>
          </div>
          <div className="property-list" data-testid="property-list">
            {filteredProperties.map(property => (
              <PropertyCard key={property.id} property={property} />
            ))}
            {filteredProperties.length === 0 && (
              <div className="no-results">
                <p>No properties match your filters</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PropertiesPage;