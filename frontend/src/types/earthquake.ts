export interface EarthquakeMarkerModel {
  id: string;
  title: string;
  magnitude: number;
  depth: number;
  timestamp: string | number;
  location: {
    lat: number;
    lng: number;
  };
  alertLevel?: 'green' | 'yellow' | 'orange' | 'red';
  significance: number;
  sourceUrl: string;
}
