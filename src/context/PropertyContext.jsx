import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import propertiesData from '../data/properties.json';
import amenitiesData from '../data/amenities.json';
import { loadSearches, saveSearch, deleteSearch as deleteSavedSearch } from '../utils/localStorage';

const PropertyContext = createContext();

export const usePropertyContext = () => {
  const context = useContext(PropertyContext);
  if (!context) {
    throw new Error('usePropertyContext must be used within PropertyProvider');
  }
  return context;
};

export function PropertyProvider({ children }) {
  const [properties] = useState(propertiesData);
  const [amenities] = useState(amenitiesData);
  const [filteredProperties, setFilteredProperties] = useState(propertiesData);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [filters, setFilters] = useState({
    location: '',
    radius: 10,
    priceMin: '',
    priceMax: '',
    bedrooms: '',
    boundary: null
  });
  const [savedSearches, setSavedSearches] = useState([]);
  const [mapCenter, setMapCenter] = useState([-122.4194, 37.7749]);
  const [viewMode, setViewMode] = useState('list');

  useEffect(() => {
    setSavedSearches(loadSearches());
  }, []);

  const applyFilters = useCallback(() => {
    let filtered = [...properties];

    if (filters.boundary) {
      filtered = filtered.filter(property => {
        const point = [property.longitude, property.latitude];
        return isPointInPolygon(point, filters.boundary);
      });
    }

    if (filters.priceMin) {
      filtered = filtered.filter(p => p.price >= parseInt(filters.priceMin));
    }
    if (filters.priceMax) {
      filtered = filtered.filter(p => p.price <= parseInt(filters.priceMax));
    }
    if (filters.bedrooms) {
      filtered = filtered.filter(p => p.bedrooms >= parseInt(filters.bedrooms));
    }

    if (filters.location && filters.locationCoords) {
      const center = filters.locationCoords;
      filtered = filtered.filter(property => {
        const distance = calculateDistance(
          center[1], center[0],
          property.latitude, property.longitude
        );
        return distance <= filters.radius;
      });
    }

    setFilteredProperties(filtered);
  }, [properties, filters]);

  const handleSaveSearch = useCallback(() => {
    const newSearch = {
      id: Date.now(),
      name: `Search ${savedSearches.length + 1}`,
      filters: { ...filters },
      timestamp: new Date().toISOString(),
      resultCount: filteredProperties.length
    };
    saveSearch(newSearch);
    setSavedSearches(prev => [newSearch, ...prev]);
  }, [filters, filteredProperties, savedSearches]);

  const handleDeleteSearch = useCallback((id) => {
    deleteSavedSearch(id);
    setSavedSearches(prev => prev.filter(s => s.id !== id));
  }, []);

  const handleLoadSearch = useCallback((search) => {
    setFilters(search.filters);
    if (search.filters.locationCoords) {
      setMapCenter(search.filters.locationCoords);
    }
  }, []);

  const value = {
    properties,
    amenities,
    filteredProperties,
    selectedProperty,
    setSelectedProperty,
    filters,
    setFilters,
    savedSearches,
    mapCenter,
    setMapCenter,
    viewMode,
    setViewMode,
    applyFilters,
    handleSaveSearch,
    handleDeleteSearch,
    handleLoadSearch
  };

  return (
    <PropertyContext.Provider value={value}>
      {children}
    </PropertyContext.Provider>
  );
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

function isPointInPolygon(point, polygon) {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect = ((yi > y) !== (yj > y)) &&
      (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}