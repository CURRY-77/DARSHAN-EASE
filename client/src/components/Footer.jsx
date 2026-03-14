import React from 'react';
import { Box, Container, Typography, Link as MuiLink, Grid } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: '#111827',
        color: '#d1d5db',
        py: 6,
        borderTop: '1px solid #1f2937'
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4} justifyContent="space-between">
          <Grid item xs={12} sm={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <AutoAwesomeIcon sx={{ color: '#ff6b00', mr: 1 }} />
              <Typography variant="h6" color="white" fontWeight="bold">
                DarshanEase
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Digitizing the traditional temple experience. Seamless online darshan booking and donations from anywhere in the world.
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Typography variant="subtitle1" color="white" fontWeight="600" sx={{ mb: 2 }}>
              Quick Links
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <MuiLink href="/" color="inherit" underline="hover">Home</MuiLink>
              <MuiLink href="/temples" color="inherit" underline="hover">Temples</MuiLink>
              <MuiLink href="/login" color="inherit" underline="hover">Sign In</MuiLink>
            </Box>
          </Grid>

          <Grid item xs={12} sm={3}>
            <Typography variant="subtitle1" color="white" fontWeight="600" sx={{ mb: 2 }}>
              Contact Us
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Email: support@darshanease.com
            </Typography>
            <Typography variant="body2">
              Phone: +91 98765 43210
            </Typography>
          </Grid>
        </Grid>
        
        <Box sx={{ textAlign: 'center', mt: 6, pt: 3, borderTop: '1px solid #1f2937' }}>
          <Typography variant="body2">
            © {new Date().getFullYear()} DarshanEase. All rights reserved.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
