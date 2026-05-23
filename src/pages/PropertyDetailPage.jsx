import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import maplibregl from 'maplibre-gl';
import { usePropertyContext } from '../context/PropertyContext';
import { findNearbyAmenities } from '../utils/geospatial';
import LoadingSpinner from '../components/LoadingSpinner';
import '../styles/property.css';

function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { properties, amenities } = usePropertyContext();
  const [property, setProperty] = useState(null);
  const [nearbyAmenities, setNearbyAmenities] = useState([]);
  const mapContainer = useRef(null);
  const detailMap = useRef(null);

  useEffect(() => {
    const found = properties.find(p => p.id === parseInt(id));
    if (found) {
      setProperty(found);
      const nearby = findNearbyAmenities(found.latitude, found.longitude, amenities);
      setNearbyAmenities(nearby);
    }
  }, [id, properties, amenities]);

  useEffect(() => {
    if (!property || !mapContainer.current) return;

    const mapStyle = import.meta.env.VITE_MAP_STYLE || 'https://demotiles.maplibre.org/style.json';
    
    detailMap.current = new maplibregl.Map({
      container: mapContainer.current,
      style: mapStyle,
      center: [property.longitude, property.latitude],
      zoom: 14
    });

    detailMap.current.on('load', () => {
      new maplibregl.Marker({ color: '#ff6b6b' })
        .setLngLat([property.longitude, property.latitude])
        .addTo(detailMap.current);

      nearbyAmenities.forEach(amenity => {
        const el = document.createElement('div');
        el.className = 'amenity-marker';
        el.innerHTML = '📍';
        
        new maplibregl.Marker({ element: el })
          .setLngLat([amenity.longitude, amenity.latitude])
          .addTo(detailMap.current);
      });
    });

    return () => {
      if (detailMap.current) {
        detailMap.current.remove();
      }
    };
  }, [property, nearbyAmenities]);

  if (!property) {
    return <LoadingSpinner />;
  }

  return (
    <div className="property-detail" data-testid="property-detail-container">
      <button onClick={() => navigate(-1)} className="back-btn">
        ← Back
      </button>

      <div className="detail-header">
        <h1 data-testid="property-title">{property.title}</h1>
        <div className="detail-price" data-testid="property-price">
          ${property.price.toLocaleString()}
        </div>
      </div>

      <div className="detail-content">
        <div className="detail-main">
          <div className="detail-image-placeholder">🏠</div>
          
          <div className="detail-info">
            <h2>Property Details</h2>
            <p data-testid="property-full-address">
              <strong>Address:</strong> {property.address}
            </p>
            <p data-testid="property-coordinates">
              <strong>Coordinates:</strong> {property.latitude.toFixed(4)}, {property.longitude.toFixed(4)}
            </p>
            <p><strong>Type:</strong> {property.type}</p>
            <p><strong>Bedrooms:</strong> {property.bedrooms}</p>
            <p><strong>Bathrooms:</strong> {property.bathrooms}</p>
            <p><strong>Square Footage:</strong> {property.sqft} sqft</p>
            <p><strong>Year Built:</strong> {property.yearBuilt || 'N/A'}</p>
          </div>
        </div>

        <div className="detail-sidebar">
          <div className="detail-map-container">
            <h2>Location</h2>
            <div
              ref={mapContainer}
              className="detail-map"
              data-testid="property-map"
              style={{ height: '300px' }}
            />
          </div>

          <div className="amenities-section" data-testid="nearby-amenities">
            <h2>Nearby Amenities</h2>
            {nearbyAmenities.map(amenity => (
              <div
                key={amenity.id}
                className="amenity-item"
                data-testid={`amenity-distance-${amenity.id}`}
              >
                <span className="amenity-type">{amenity.type}</span>
                <span className="amenity-name">{amenity.name}</span>
                <span className="amenity-distance">{amenity.distance} km</span>
              </div>
            ))}
            {nearbyAmenities.length === 0 && (
              <p>No nearby amenities found</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PropertyDetailPage;