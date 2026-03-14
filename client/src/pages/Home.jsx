import React, { useEffect, useState } from 'react';
import { Box, Container, Typography, Grid, Card, CardContent, CardMedia, Button, Chip, Skeleton, useTheme } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const theme = useTheme();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        // Fallback static data if API isn't ready
        const fallbackData = [
          {
            _id: '1',
            name: 'Kashi Vishwanath Temple',
            location: { city: 'Varanasi', state: 'Uttar Pradesh' },
            deity: 'Lord Shiva',
            images: [{ url: 'https://images.unsplash.com/photo-1623862215162-43bb222d4a51?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' }],
            tags: ['Jyotirlinga', 'Historic']
          },
          {
            _id: '2',
            name: 'Meenakshi Amman Temple',
            location: { city: 'Madurai', state: 'Tamil Nadu' },
            deity: 'Goddess Meenakshi',
            images: [{ url: 'https://images.unsplash.com/photo-1596483162811-37f22ec14a1e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' }],
            tags: ['Architecture', 'Ancient']
          },
          {
            _id: '3',
            name: 'Golden Temple (Harmandir Sahib)',
            location: { city: 'Amritsar', state: 'Punjab' },
            deity: 'Guru Granth Sahib',
            images: [{ url: 'https://images.unsplash.com/photo-1588611910108-72b90ceb6de9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' }],
            tags: ['Sikhism', 'Peace']
          }
        ];

        try {
          const res = await api.get('/temples/featured');
          if (res.data.success && res.data.data.length > 0) {
            setFeatured(res.data.data);
          } else {
            setFeatured(fallbackData);
          }
        } catch (err) {
          setFeatured(fallbackData);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <Box>
      {/* Hero Section */}
      <Box className="hero-section">
        <Container maxWidth="md" className="hero-content">
          <AutoAwesomeIcon sx={{ fontSize: 60, color: '#ff6b00', mb: 2 }} />
          <Typography variant="h2" component="h1" gutterBottom fontWeight="bold" sx={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
            Digitize Your Divine Journey
          </Typography>
          <Typography variant="h5" sx={{ mb: 4, opacity: 0.9, textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
            Skip the long queues. Book Darshan slots, manage poojas, and offer donations seamlessly from anywhere in the world.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/temples')}
              endIcon={<ArrowForwardIcon />}
              sx={{ px: 4, py: 1.5, fontSize: '1.1rem', borderRadius: 8, bgcolor: '#ff6b00', '&:hover': { bgcolor: '#e65c00' } }}
            >
              Explore Temples
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Featured Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h4" component="h2" fontWeight="bold" gutterBottom color="secondary.dark">
            Sacred Destinations
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Discover the most revered spiritual sites across the country
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {loading
            ? Array.from(new Array(3)).map((_, index) => (
                <Grid item xs={12} md={4} key={index}>
                  <Skeleton variant="rectangular" height={250} sx={{ borderRadius: 2 }} />
                  <Skeleton variant="text" height={40} sx={{ mt: 1 }} />
                  <Skeleton variant="text" width="60%" />
                </Grid>
              ))
            : featured.map((temple) => (
                <Grid item xs={12} md={4} key={temple._id}>
                  <Card 
                    className="temple-card"
                    sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3, overflow: 'hidden', cursor: 'pointer' }}
                    onClick={() => navigate(`/temples/${temple._id}`)}
                  >
                    <Box sx={{ position: 'relative' }}>
                      <CardMedia
                        component="img"
                        height="250"
                        image={temple.images && temple.images[0] ? temple.images[0].url : 'https://images.unsplash.com/photo-1601314002592-b8734bca6604?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'}
                        alt={temple.name}
                        sx={{ transition: 'transform 0.5s', '&:hover': { transform: 'scale(1.05)' } }}
                      />
                      <Box sx={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 1 }}>
                        {temple.tags?.slice(0, 2).map((tag, idx) => (
                          <Chip key={idx} label={tag} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.9)', fontWeight: 'bold' }} />
                        ))}
                      </Box>
                    </Box>
                    <CardContent sx={{ flexGrow: 1, p: 3 }}>
                      <Typography gutterBottom variant="h5" component="h2" fontWeight="bold">
                        {temple.name}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary', mb: 1 }}>
                        <LocationOnIcon sx={{ fontSize: 18, mr: 0.5, color: '#ff6b00' }} />
                        <Typography variant="body2">
                          {temple.location?.city}, {temple.location?.state}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        Deity: <Typography component="span" fontWeight="bold" color="secondary.main">{temple.deity}</Typography>
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default Home;
