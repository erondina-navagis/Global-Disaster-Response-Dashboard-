import { useState, useEffect } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, Box, Typography, Divider, CircularProgress } from '@mui/material';
import theme from './theme';
import { LayersDashboard } from './components/LayersDashboard';
import { MapActionButtons } from './components/MapActionButtons';
import type { EarthquakeMarkerModel } from './types/earthquake';

// Custom dark mode styling for the map
export const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#212121" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#212121" }] },
  { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#757575" }] },
  { featureType: "administrative.country", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
  { featureType: "administrative.land_parcel", stylers: [{ visibility: "off" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#bdbdbd" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
  { featureType: "road", elementType: "geometry.fill", stylers: [{ color: "#2c2c2c" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#8a8a8a" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#000000" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#3d3d3d" }] }
];

const BACKEND_URL = 'http://localhost:3001/api';

function App() {
  const [selectedEq, setSelectedEq] = useState<EarthquakeMarkerModel | null>(null);
  const [apiKey, setApiKey] = useState<string>('');
  const [earthquakes, setEarthquakes] = useState<EarthquakeMarkerModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialization: Fetch Map Config and Earthquake Data via Proxy
  useEffect(() => {
    const initializeData = async () => {
      try {
        setLoading(true);
        // Fetch API Key from backend
        const configRes = await fetch(`${BACKEND_URL}/config`);
        if (!configRes.ok) throw new Error('Failed to fetch config');
        const configData = await configRes.json();
        setApiKey(configData.googleMapsApiKey || '');

        // Fetch Earthquake Array
        const eqRes = await fetch(`${BACKEND_URL}/earthquakes`);
        if (!eqRes.ok) throw new Error('Failed to fetch earthquake data');
        const eqData = await eqRes.json();
        
        // Take the top 500 records to keep rendering performant during testing
        setEarthquakes(eqData.data.slice(0, 500)); 
      } catch (err: any) {
        console.error("Initialization error:", err);
        setError(err.message || 'Unknown error occurred.');
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      
      {/* Full viewport container */}
      <Box sx={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', bgcolor: '#121212' }}>
        
        {loading ? (
          <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="100%">
             <CircularProgress sx={{ color: 'white' }} />
             <Typography sx={{ mt: 2, color: 'white' }}>Connecting to data streams...</Typography>
          </Box>
        ) : error ? (
           <Box display="flex" alignItems="center" justifyContent="center" height="100%" color="error.main">
            <Typography variant="h6">Error: {error}. Is the backend running?</Typography>
          </Box>
        ) : apiKey ? (
          <APIProvider apiKey={apiKey}>
            <Map
              defaultCenter={{ lat: 10, lng: 121 }} // Default map center (Global scope roughly focused on Pacific)
              defaultZoom={4}
              gestureHandling={'greedy'}
              disableDefaultUI={true}
              mapId="DEMO_MAP_ID"
              styles={darkMapStyle as any} 
              style={{ width: '100%', height: '100%' }}
            >
              
              {/* Dynamic rendering of proxied Earthquakes */}
              {earthquakes.map((eq) => (
                <AdvancedMarker key={eq.id} position={eq.location} onClick={() => setSelectedEq(eq)}>
                  <Pin 
                    background={eq.magnitude > 5 ? '#e53935' : (eq.magnitude > 3 ? '#fb8c00' : '#4fc3f7')} 
                    borderColor={'#fff'} 
                    glyphColor={'#fff'} 
                    scale={eq.magnitude > 4.5 ? 1.5 : (eq.magnitude > 3 ? 1.1 : 0.8)}
                  />
                </AdvancedMarker>
              ))}

            </Map>
          </APIProvider>
        ) : (
          <Box display="flex" alignItems="center" justifyContent="center" height="100%" bgcolor="#121212">
            <Typography variant="h6" color="error">
              Google Maps connection failed. Ensure GOOGLE_MAPS_API_KEY is defined in the proxy .env file.
            </Typography>
          </Box>
        )}

        {/* Floating UI Elements */}
        {(!loading && !error) && (
          <>
            <LayersDashboard />
            <MapActionButtons />
          </>
        )}

        {/* Selected Details Panel */}
        {selectedEq && (
          <Box 
            sx={{
              position: 'absolute',
              bottom: 24,
              left: '50%',
              transform: 'translateX(-50%)',
              width: '80%',
              maxWidth: 600,
              bgcolor: 'background.paper', // Using custom glassmorphism paper 
              p: 2,
              borderRadius: 2,
              boxShadow: 3,
              display: 'flex',
              flexDirection: 'column',
              zIndex: 10
            }}
          >
            <Typography variant="h6" fontWeight="bold">{selectedEq.title}</Typography>
            <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.2)' }} />
            <Box display="flex" justifyContent="space-between">
              <Typography variant="body2" sx={{ color: '#e53935', fontWeight: 'bold' }}>
                Magnitude: {selectedEq.magnitude}
              </Typography>
              <Typography variant="body2" color="rgba(255,255,255,0.7)">
                Depth: {selectedEq.depth} km
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ mt: 1, opacity: 0.6 }}>
              Local Time: {new Date(selectedEq.timestamp).toLocaleString()}
            </Typography>
          </Box>
        )}

      </Box>
    </ThemeProvider>
  );
}

export default App;
