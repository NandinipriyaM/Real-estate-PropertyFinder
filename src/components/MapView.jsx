import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { usePropertyContext } from '../context/PropertyContext';
import '../styles/map.css';

function MapView() {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const markers = useRef([]);
  const drawControl = useRef(null);
  const {
    filteredProperties,
    selectedProperty,
    setSelectedProperty,
    filters,
    setFilters,
    mapCenter
  } = usePropertyContext();
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    if (!mapContainer.current) return;

    const mapStyle = import.meta.env.VITE_MAP_STYLE || 'https://demotiles.maplibre.org/style.json';

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: mapStyle,
      center: mapCenter,
      zoom: 12
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    map.current.on('load', () => {
      setMapLoaded(true);
      window.mapboxMap = map.current;
      window.mapboxMapLoaded = true;
    });

    return () => {
      if (map.current) {
        window.mapboxMap = null;
        window.mapboxMapLoaded = false;
        map.current.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    markers.current.forEach(marker => marker.remove());
    markers.current = [];

    filteredProperties.forEach(property => {
      const el = document.createElement('div');
      el.className = 'marker';
      el.setAttribute('data-testid', `map-marker-${property.id}`);
      el.innerHTML = `<div class="marker-price">$${property.price.toLocaleString()}</div>`;
      el.style.backgroundColor = selectedProperty?.id === property.id ? '#ff6b6b' : '#3b82f6';

      el.addEventListener('click', () => {
        setSelectedProperty(property);
        map.current.flyTo({
          center: [property.longitude, property.latitude],
          zoom: 14
        });
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([property.longitude, property.latitude])
        .addTo(map.current);

      markers.current.push(marker);
    });
  }, [filteredProperties, selectedProperty, mapLoaded]);

  useEffect(() => {
    if (!map.current || !selectedProperty) return;

    const validMarkers = markers.current.filter(m => m.getElement());
    validMarkers.forEach(marker => {
      const el = marker.getElement();
      const lngLat = marker.getLngLat();
      const matchingProperty = filteredProperties.find(
        p => p.longitude === lngLat.lng && p.latitude === lngLat.lat
      );
      if (el && matchingProperty) {
        el.style.backgroundColor = matchingProperty.id === selectedProperty.id ? '#ff6b6b' : '#3b82f6';
      }
    });
  }, [selectedProperty, filteredProperties]);

  useEffect(() => {
    if (!map.current || !filters.radius || !filters.locationCoords) return;

    const sourceId = 'radius-circle';
    if (map.current.getSource(sourceId)) {
      map.current.getSource(sourceId).setData({
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Point',
          coordinates: [filters.locationCoords[0], filters.locationCoords[1]]
        }
      });
    } else if (filters.locationCoords) {
      map.current.addSource(sourceId, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Point',
            coordinates: [filters.locationCoords[0], filters.locationCoords[1]]
          }
        }
      });

      map.current.addLayer({
        id: sourceId,
        type: 'circle',
        source: sourceId,
        paint: {
          'circle-radius': {
            stops: [
              [0, 0],
              [20, filters.radius * 100]
            ],
            base: 2
          },
          'circle-color': '#3b82f6',
          'circle-opacity': 0.2,
          'circle-stroke-width': 1,
          'circle-stroke-color': '#3b82f6'
        }
      });
    }
  }, [filters.radius, filters.locationCoords]);

  return (
    <div className="map-wrapper">
      <div
        ref={mapContainer}
        className="map-container"
        data-testid="map-container"
      />
      {mapLoaded && <div data-testid="map-loaded" style={{ display: 'none' }} />}
      {filters.boundary && <div data-testid="boundary-active" style={{ display: 'none' }} />}
    </div>
  );
}

export default MapView;