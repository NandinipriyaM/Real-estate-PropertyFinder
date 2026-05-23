import React, { useRef } from 'react';
import { usePropertyContext } from '../context/PropertyContext';

function BoundaryControls() {
  const { filters, setFilters } = usePropertyContext();
  const drawRef = useRef(null);

  const handleDrawBoundary = () => {
    if (window.mapboxMap) {
      const map = window.mapboxMap;
      const drawPoints = [];
      let polygon = null;

      const clickHandler = (e) => {
        drawPoints.push([e.lngLat.lng, e.lngLat.lat]);
        
        if (polygon) {
          polygon.remove();
        }

        if (drawPoints.length >= 3) {
          const geojson = {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'Polygon',
              coordinates: [[...drawPoints, drawPoints[0]]]
            }
          };

          if (map.getSource('boundary')) {
            map.getSource('boundary').setData(geojson);
          } else {
            map.addSource('boundary', {
              type: 'geojson',
              data: geojson
            });

            map.addLayer({
              id: 'boundary',
              type: 'fill',
              source: 'boundary',
              paint: {
                'fill-color': '#3b82f6',
                'fill-opacity': 0.2
              }
            });

            map.addLayer({
              id: 'boundary-outline',
              type: 'line',
              source: 'boundary',
              paint: {
                'line-color': '#3b82f6',
                'line-width': 2
              }
            });
          }
        }
      };

      const dblClickHandler = () => {
        map.off('click', clickHandler);
        map.off('dblclick', dblClickHandler);
        
        if (drawPoints.length >= 3) {
          setFilters({
            ...filters,
            boundary: [...drawPoints, drawPoints[0]]
          });
        }
      };

      map.on('click', clickHandler);
      map.on('dblclick', dblClickHandler);
    }
  };

  const handleClearBoundary = () => {
    setFilters({ ...filters, boundary: null });
    if (window.mapboxMap) {
      const map = window.mapboxMap;
      if (map.getLayer('boundary-outline')) map.removeLayer('boundary-outline');
      if (map.getLayer('boundary')) map.removeLayer('boundary');
      if (map.getSource('boundary')) map.removeSource('boundary');
    }
  };

  return (
    <div className="filter-group boundary-controls">
      <label>Boundary Search</label>
      <div className="filter-row">
        <button
          onClick={handleDrawBoundary}
          data-testid="draw-boundary-button"
          className="boundary-btn"
        >
          ✏️ Draw Boundary
        </button>
        {filters.boundary && (
          <button
            onClick={handleClearBoundary}
            data-testid="clear-boundary-button"
            className="clear-boundary-btn"
          >
            ❌ Clear
          </button>
        )}
      </div>
      {filters.boundary && (
        <div className="boundary-active-text">✓ Boundary active</div>
      )}
    </div>
  );
}

export default BoundaryControls;