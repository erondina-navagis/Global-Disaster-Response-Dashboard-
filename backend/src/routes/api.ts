import { Router, Request, Response } from 'express';
import axios from 'axios';

const router = Router();

// USGS GeoJSON Summary Format: https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php
// We use the "All Earthquakes, Past Day" feed as the default
const USGS_API_URL = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson';

/**
 * Interface definition describing the shape of the data we send to the frontend.
 * Must match EarthquakeMarkerModel in the React app.
 */
interface ProxyEarthquakeResponse {
  id: string;
  title: string;
  magnitude: number;
  depth: number;
  timestamp: number; // Unix epoch
  location: { lat: number; lng: number; };
  alertLevel?: string;
  significance: number;
  sourceUrl: string;
}

/**
 * GET /api/config
 * Returns safe public configuration, like API keys that are restricted by HTTP Referrer.
 */
router.get('/config', (req: Request, res: Response) => {
  res.json({
    googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || ''
  });
});

/**
 * GET /api/earthquakes
 * Fetches data from USGS, normalizes it, and sends it to the frontend.
 * This completely abstracts the data source and hides any potential external authentication.
 */
router.get('/earthquakes', async (req: Request, res: Response) => {
  try {
    const response = await axios.get(USGS_API_URL);
    
    if (!response.data || !response.data.features) {
       return res.status(502).json({ error: 'Invalid response from upstream data provider' });
    }

    const rawFeatures = response.data.features;
    
    // Map the raw GeoJSON format into our simplified Tracker App interface
    // See USGS Docs for properties definition: https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php
    const mappedEarthquakes: ProxyEarthquakeResponse[] = rawFeatures.map((feature: any) => {
      const { id, properties, geometry } = feature;
      
      // geometry.coordinates is an array formatted as [longitude, latitude, depth]
      const [lng, lat, depth] = geometry.coordinates;

      return {
        id: id,
        title: properties.title,
        magnitude: properties.mag,
        depth: depth,
        timestamp: properties.time, 
        location: { lat, lng },
        alertLevel: properties.alert || undefined,
        significance: properties.sig,
        sourceUrl: properties.url
      };
    });

    res.status(200).json({
      count: mappedEarthquakes.length,
      data: mappedEarthquakes
    });

  } catch (error) {
    console.error("[api]: Error fetching earthquake data:", error);
    res.status(500).json({ error: 'Failed to fetch earthquake telemetry data from upstream.' });
  }
});

export default router;
