# Technical Specification: Earthquake Tracker App

## 1. Overview
This document outlines the technical design for a React-based application that visualizes earthquake data on an interactive Google Map. A key focus of this architecture is security, specifically implementing a backend proxy to protect API keys.

## 2. Architecture Stack
*   **Frontend**: React (TypeScript recommended), `@react-google-maps/api`
*   **Backend Proxy**: Node.js / Express (or Serverless Functions like AWS Lambda / Vercel API routes)
*   **External APIs**: 
    *   Google Maps JavaScript API
    *   USGS Earthquake Hazards Program API (or similar data source)

## 3. Secure Backend Proxy Plan

Exposing the Google Maps API key or other sensitive keys (like premium weather/seismic data API keys) in the client-side code poses a significant security risk.

### Implementation Strategy:
1.  **Environment Variables**: Store the `GOOGLE_MAPS_API_KEY` and other external API keys strictly in backend environment variables (`.env`).
2.  **Backend Proxy Endpoint**: Create a backend endpoint (e.g., `/api/map-token` or `/api/init-map`) that the React app calls upon initialization.
3.  **Google Cloud Console Restrictions**: 
    *   Apply **HTTP Referrer Restrictions** immediately in the Google Cloud Console so the API key only works on your specific production domain (e.g., `https://your-app.com/*`).
    *   Apply **API Restrictions** to ensure the key can only be used for the exact Maps services required (e.g., Maps JavaScript API, Geocoding API).
4.  **Data Fetching Proxy**: All requests for earthquake data should run through the backend API (`/api/earthquakes`). The backend performs the fetch to the external seismic data provider, formats the data, and returns it to the client. This hides the origin source and any necessary authentication headers.
5.  **Rate Limiting & CORS**: Configure CORS on the proxy server to strictly allow origin domains. Implement rate limiting (e.g., using `express-rate-limit`) to prevent abuse from malicious scrape attempts or DDoS attacks.

## 4. Data Structures

### Earthquake Marker Model
The primary data interface used by the frontend to render markers and display information in tooltips/side panels.

```typescript
/**
 * Represents a single earthquake event to be displayed on the map.
 */
interface EarthquakeMarker {
  id: string;                 // Unique event identifier (e.g., "us6000jllz")
  title: string;              // Descriptive title (e.g., "M 5.1 - 22 km WSW of ...")
  
  // Core Metrics
  magnitude: number;          // Earthquake magnitude
  depth: number;              // Depth of the event in kilometers
  timestamp: string | number; // ISO 8601 string or Unix epoch footprint
  
  // Location
  location: {
    lat: number;              // Latitude
    lng: number;              // Longitude
  };
  
  // Metadata
  alertLevel?: 'green' | 'yellow' | 'orange' | 'red'; // Impact estimate
  significance: number;       // Calculated importance/impact score
  sourceUrl: string;          // Link to the official event page
}
```

## 5. Frontend Component Design
1.  **`MapDashboard`**: The high-level container managing the state of selected earthquakes, map viewport, and loading states.
2.  **`GoogleMapContainer`**: Wraps the Maps script loader and instance. Handles custom map styling to fit the disaster response aesthetic.
3.  **`EarthquakeMarkerLayer`**: Maps over the array of `EarthquakeMarker` objects, rendering customized markers. The size and color of the marker should scale dynamically based on the `magnitude` and `depth` properties.
4.  **`DetailsPanel``: A sliding overlay or sidebar that populates with the full properties of an `EarthquakeMarker` when it is clicked by the user.
