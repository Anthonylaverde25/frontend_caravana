import { Box, Typography, Divider } from '@mui/material';

const Footer = () => {
  return (
    <Box 
      component="footer" 
      sx={{ 
        position: 'fixed', 
        bottom: 0, 
        width: '100%', 
        bgcolor: 'background.paper', 
        borderTop: 1, 
        borderColor: 'divider', 
        height: 32, 
        px: 3, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        zIndex: (theme) => theme.zIndex.drawer + 1
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box 
            sx={{ 
              width: 8, 
              height: 8, 
              borderRadius: '50%', 
              bgcolor: 'tone.done.main', 
              mr: 1,
              boxShadow: (theme) => `0 0 0 2px ${theme.palette.tone.done.soft}`
            }} 
          />
          <Typography variant="caption" sx={{ fontSize: 'min', fontWeight: 500, color: 'text.secondary' }}>
            System Ready
          </Typography>
        </Box>
        <Divider orientation="vertical" flexItem sx={{ height: 12, my: 'auto' }} />
        <Typography variant="caption" sx={{ fontSize: 'min', fontWeight: 500, color: 'text.secondary' }}>
          Last Sync: 10:42 AM
        </Typography>
      </Box>
      <Box>
        <Typography variant="caption" sx={{ fontSize: 'min', fontWeight: 500, color: 'text.secondary' }}>
          Fiori Enterprise v4.2.0
        </Typography>
      </Box>
    </Box>
  );
};

export default Footer;
