import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/property.css';

function PropertyCard({ property }) {
  return (
    <div
      className="property-card"
      data-testid={`property-card-${property.id}`}
    >
      <Link to={`/property/${property.id}`} className="property-card-link">
        <div className="property-image">
          <span className="property-type-badge">{property.type}</span>
          <div className="property-image-placeholder">
            🏠
          </div>
        </div>
        <div className="property-info">
          <h3 data-testid={`property-title-${property.id}`}>{property.title}</h3>
          <p data-testid={`property-price-${property.id}`} className="property-price">
            ${property.price.toLocaleString()}
          </p>
          <p data-testid={`property-address-${property.id}`} className="property-address">
            {property.address}
          </p>
          <div className="property-features">
            <span>🛏 {property.bedrooms} beds</span>
            <span>🚿 {property.bathrooms} baths</span>
            <span>📐 {property.sqft} sqft</span>
          </div>
        </div>
      </Link>
    </div>
  );
}

export default PropertyCard;