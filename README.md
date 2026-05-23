````markdown
# 🏠 Real Estate Property Finder

A comprehensive real estate property finder application with interactive maps, geospatial search capabilities, saved searches, and automated integration testing.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Usage](#usage)
  - [Local Development](#local-development)
  - [Docker Deployment](#docker-deployment)
- [Testing](#testing)
- [API Integration](#api-integration)
- [Environment Variables](#environment-variables)
- [Screenshots](#screenshots)

---

## ✨ Features

- **Interactive Map** - MapLibre GL JS with OpenStreetMap tiles (no API key required)
- **Property Markers** - Color-coded markers with pricing on the map
- **Location Autocomplete** - OpenStreetMap Nominatim API for address search
- **Radius Search** - Filter properties within a customizable radius using Haversine formula
- **Polygon Boundary Search** - Draw custom boundaries on the map for precise area search
- **Price & Bedroom Filters** - Filter by price range and minimum bedrooms
- **Saved Searches** - Save and load searches with localStorage persistence
- **Property Detail Pages** - View full property details with nearby amenities
- **Amenity Distance Calculation** - Calculate distances to schools, groceries, transit, and more
- **Responsive Design** - Works on desktop and mobile devices
- **Automated Testing** - Puppeteer integration tests with JSON report generation

---

## 🛠 Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend** | React 18, React Router DOM |
| **Build Tool** | Vite 5 |
| **Map Library** | MapLibre GL JS 3.x |
| **Map Tiles** | OpenStreetMap (free, no key) |
| **Geocoding** | OpenStreetMap Nominatim API |
| **Geospatial** | Haversine formula, Ray-casting algorithm |
| **State Management** | React Context API |
| **Persistence** | localStorage |
| **Testing** | Puppeteer, Jest |
| **Containerization** | Docker, Docker Compose |
| **Language** | JavaScript (ES6+ Modules) |

---

## 📁 Project Structure

```text
Real-estate-PropertyFinder/
├── docker-compose.yml
├── Dockerfile
├── Dockerfile.test
├── .dockerignore
├── .env.example
├── .env.test
├── package.json
├── vite.config.js
├── index.html
├── README.md
├── public/
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── data/
│   │   ├── properties.json
│   │   └── amenities.json
│   ├── utils/
│   │   ├── haversine.js
│   │   ├── geospatial.js
│   │   └── localStorage.js
│   ├── context/
│   │   └── PropertyContext.jsx
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── MapView.jsx
│   │   ├── PropertyCard.jsx
│   │   ├── FiltersPanel.jsx
│   │   ├── SavedSearchCard.jsx
│   │   ├── LoadingSpinner.jsx
│   │   └── BoundaryControls.jsx
│   ├── pages/
│   │   ├── PropertiesPage.jsx
│   │   ├── PropertyDetailPage.jsx
│   │   ├── SavedSearchesPage.jsx
│   │   └── NotFoundPage.jsx
│   └── styles/
│       ├── app.css
│       ├── map.css
│       ├── filters.css
│       └── property.css
├── tests/
│   └── integration/
└── test-results/
````

---

## 📦 Prerequisites

* **Node.js** v18 or higher
* **npm** v9 or higher
* **Docker** (optional, for containerized deployment)

---

## 🚀 Installation

### Local Setup

```bash
git clone <repository-url>
cd Real-estate-PropertyFinder

npm install

npm run dev
```

The application will be available at **http://localhost:3006**

### Docker Setup

```bash
docker-compose up -d

docker-compose ps

docker-compose down
```

---

## 💻 Usage

### Local Development

```bash
npm run dev

npm run build

npm run preview
```

### Docker Commands

```bash
docker-compose up -d

docker-compose logs -f

docker-compose exec puppeteer-integration-tests node tests/integration/setup.js

docker-compose build --no-cache

docker-compose down

docker-compose down --rmi all
```

---

## 🧪 Testing

### Run Integration Tests

```bash
npm run dev
# OR
docker-compose up -d

node tests/integration/setup.js

docker-compose exec puppeteer-integration-tests node tests/integration/setup.js
```

### Test Suites (7 Total)

| # | Test                  | Description                                              |
| - | --------------------- | -------------------------------------------------------- |
| 1 | Map Initialization    | Verifies MapLibre GL JS loads with OpenStreetMap tiles   |
| 2 | Location Autocomplete | Tests Nominatim API suggestions and selection            |
| 3 | Geospatial Search     | Tests radius-based property filtering (25km)             |
| 4 | Map Interactions      | Tests marker clicks, zoom controls, draw boundary        |
| 5 | Property Filtering    | Tests price range and bedroom filters                    |
| 6 | Saved Searches        | Tests save, load, delete functionality with localStorage |
| 7 | Property Detail       | Tests detail page with nearby amenities                  |

---

## 🔌 API Integration

### Map Tiles

* **Provider**: OpenStreetMap via MapLibre Demo Tiles
* **URL**: `https://demotiles.maplibre.org/style.json`
* **Cost**: Free, no API key required

### Geocoding (Autocomplete)

* **Provider**: OpenStreetMap Nominatim
* **Endpoint**: `https://nominatim.openstreetmap.org/search?q=LOCATION&format=json`
* **Rate Limit**: 1 request per second
* **Cost**: Free, no API key required

---

## 🔧 Environment Variables

```env
MAPBOX_ACCESS_TOKEN=pk.test.mock-token-for-testing-purposes
MAPBOX_STYLE=mapbox://styles/mapbox/streets-v11

VITE_MAP_STYLE=https://demotiles.maplibre.org/style.json
```

---

## 🗺️ Geospatial Features

### Radius Search

* **Algorithm**: Haversine formula
* **Earth Radius**: 6,371 km

### Boundary Search

* **Algorithm**: Ray-casting (point-in-polygon)

### Nearby Amenities

* **Calculation**: Haversine distances to amenities

---

## 📊 Data

### Properties

* **Total**: 33 properties
* **Cities**: San Francisco, Los Angeles, New York

### Amenities

* **Types**: school, grocery, metro, hospital, park, restaurant

---

## 🎯 Key Design Decisions

1. **MapLibre over Mapbox** – Free and open-source
2. **Context API over Redux** – Simpler architecture
3. **localStorage over IndexedDB** – Lightweight persistence
4. **Multi-stage Docker build** – Smaller production image
5. **Host-based testing** – Avoid Chromium SSL networking issues

---

## 📝 Data Attributes for Testing

* `data-testid="map-container"`
* `data-testid="location-autocomplete"`
* `data-testid="property-card-{id}"`
* `data-testid="map-marker-{id}"`
* `data-testid="amenity-distance-{id}"`
* `data-testid="saved-search-{id}"`

---

