import React, { useState } from 'react';
import { Box, Typography, List, ListItem, ListItemIcon, ListItemText, Switch, Drawer } from '@mui/material';
import MapIcon from '@mui/icons-material/Map';
import LayersIcon from '@mui/icons-material/Layers';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

export function LayersDashboard() {
  const [layers, setLayers] = useState({
    earthquakes: true,
    tsunami: false,
    heatmap: false
  });

  const toggleLayer = (layer: keyof typeof layers) => {
    setLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  };

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 24,
        left: 24,
        width: 300,
        bgcolor: 'background.paper',
        borderRadius: 2,
        boxShadow: 3,
        zIndex: 10,
        overflow: 'hidden'
      }}
    >
      <Box sx={{ p: 2, bgcolor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: 1 }}>
        <MapIcon color="primary" />
        <Typography variant="h6" fontWeight="bold">Global Disaster</Typography>
      </Box>

      <List sx={{ pt: 0 }}>
        <ListItem>
          <ListItemIcon><WarningAmberIcon sx={{ color: '#fb8c00' }} /></ListItemIcon>
          <ListItemText primary="Earthquakes (USGS)" secondary="Global seismic activity" />
          <Switch 
            checked={layers.earthquakes} 
            onChange={() => toggleLayer('earthquakes')} 
            color="warning" 
          />
        </ListItem>

        <ListItem>
          <ListItemIcon><LayersIcon sx={{ color: '#03a9f4' }} /></ListItemIcon>
          <ListItemText primary="Tsunami Warnings" secondary="NOAA active alerts" />
          <Switch 
            checked={layers.tsunami} 
            onChange={() => toggleLayer('tsunami')} 
            color="info" 
          />
        </ListItem>
        
        <ListItem>
          <ListItemIcon><MapIcon sx={{ color: '#e53935' }} /></ListItemIcon>
          <ListItemText primary="Intensity Heatmap" secondary="Density of events" />
          <Switch 
            checked={layers.heatmap} 
            onChange={() => toggleLayer('heatmap')} 
            color="error" 
          />
        </ListItem>
      </List>
    </Box>
  );
}
