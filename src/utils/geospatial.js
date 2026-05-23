import { haversineDistance } from './haversine';

export function filterByRadius(properties, centerLat, centerLon, radiusKm) {
  return properties.filter(property => {
    const distance = haversineDistance(
      centerLat, centerLon,
      property.latitude, property.longitude
    );
    property.distance = distance;
    return distance <= radiusKm;
  });
}

export function filterByBoundary(properties, boundaryPolygon) {
  return properties.filter(property => {
    return isPointInPolygon(
      [property.longitude, property.latitude],
      boundaryPolygon
    );
  });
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

export function findNearbyAmenities(propertyLat, propertyLon, amenities, maxDistance = 5) {
  return amenities.map(amenity => {
    const distance = haversineDistance(
      propertyLat, propertyLon,
      amenity.latitude, amenity.longitude
    );
    return {
      ...amenity,
      distance: parseFloat(distance.toFixed(2))
    };
  }).filter(a => a.distance <= maxDistance)
    .sort((a, b) => a.distance - b.distance);
}