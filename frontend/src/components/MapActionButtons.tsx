import React from 'react';
import { Box, IconButton, Tooltip } from '@mui/material';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import SettingsIcon from '@mui/icons-material/Settings';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';

export function MapActionButtons() {
  return (
    <Box
      sx={{
        position: 'absolute',
        top: 24,
        right: 24,
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        zIndex: 10,
      }}
    >
      <Box sx={{ bgcolor: 'background.paper', borderRadius: 2, boxShadow: 3, display: 'flex', flexDirection: 'column' }}>
        <Tooltip title="Zoom In" placement="left">
          <IconButton sx={{ color: 'white', p: 1.5 }}>
            <ZoomInIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Zoom Out" placement="left">
          <IconButton sx={{ color: 'white', p: 1.5, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <ZoomOutIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Box sx={{ bgcolor: 'background.paper', borderRadius: 2, boxShadow: 3, mt: 1 }}>
        <Tooltip title="My Location" placement="left">
          <IconButton sx={{ color: 'white', p: 1.5 }}>
            <MyLocationIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Box sx={{ bgcolor: 'background.paper', borderRadius: 2, boxShadow: 3, mt: 1 }}>
        <Tooltip title="Dashboard Settings" placement="left">
          <IconButton sx={{ color: 'white', p: 1.5 }}>
            <SettingsIcon />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
}
