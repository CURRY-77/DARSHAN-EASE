import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Grid, Card, CardContent, CardMedia, TextField, InputAdornment, Pagination, CircularProgress, Chip, IconButton } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ClearIcon from '@mui/icons-material/Clear';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

const TempleList = () => {
  const [temples, setTemples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  const fetchTemples = async (searchTerm = '', pageNum = 1) => {
    setLoading(true);
    try {
      const res = await api.get(`/temples?search=${searchTerm}&page=${pageNum}&limit=9`);
      if (res.data.success) {
        setTemples(res.data.data);
        setTotalPages(res.data.pagination.pages);
      }
    } catch (error) {
      console.error('Error fetching temples:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemples(search, page);
    // eslint-disable-next-line
  }, [page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchTemples(search, 1);
  };

  const clearSearch = () => {
    setSearch('');
    setPage(1);
    fetchTemples('', 1);
  };

  return (
    <Box sx={{ py: 6, minHeight: '80vh', backgroundColor: '#f4f6f8' }}>
      <Container maxWidth="lg">
        {/* Header and Search */}
        <Box sx={{ mb: 6, textAlign: 'center' }}>
          <Typography variant="h3" fontWeight="bold" gutterBottom color="secondary.dark">
            Explore Holy Destinations
          </Typography>
          <Box component="form" onSubmit={handleSearchSubmit} sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <TextField
              variant="outlined"
              placeholder="Search by temple name, deity, or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ width: { xs: '100%', sm: '600px' }, bgcolor: 'white', borderRadius: 2 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: search && (
                  <InputAdornment position="end">
                    <IconButton onClick={clearSearch} edge="end">
                      <ClearIcon />
                    </IconButton>
                  </InputAdornment>
                ),
                sx: { borderRadius: 2 }
              }}
            />
          </Box>
        </Box>

        {/* Loading State or Grid */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 10 }}>
            <CircularProgress color="primary" />
          </Box>
        ) : temples.length === 0 ? (
          <Typography variant="h6" align="center" color="text.secondary" sx={{ my: 10 }}>
            No temples found matching your search.
          </Typography>
        ) : (
          <>
            <Grid container spacing={4}>
              {temples.map((temple) => (
                <Grid item xs={12} sm={6} md={4} key={temple._id}>
                  <Card 
                    className="temple-card"
                    sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3, cursor: 'pointer', transition: '0.3s' }}
                    onClick={() => navigate(`/temples/${temple._id}`)}
                  >
                    <CardMedia
                      component="img"
                      height="220"
                      image={temple.images && temple.images[0] ? temple.images[0].url : 'https://images.unsplash.com/photo-1601314002592-b8734bca6604?ixlib=rb-4.0.3'}
                      alt={temple.name}
                    />
                    <CardContent sx={{ flexGrow: 1, p: 3 }}>
                      <Box sx={{ mb: 2 }}>
                        {temple.tags?.slice(0, 3).map((tag, idx) => (
                          <Chip key={idx} label={tag} size="small" variant="outlined" color="primary" sx={{ mr: 1, mb: 1, fontWeight: 'bold' }} />
                        ))}
                      </Box>
                      <Typography gutterBottom variant="h5" component="h2" fontWeight="bold">
                        {temple.name}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary', mb: 1.5 }}>
                        <LocationOnIcon sx={{ fontSize: 18, mr: 0.5, color: '#ff6b00' }} />
                        <Typography variant="body2">
                          {temple.location?.city}, {temple.location?.state}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {temple.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
                <Pagination 
                  count={totalPages} 
                  page={page} 
                  onChange={(e, val) => setPage(val)} 
                  color="primary" 
                  size="large" 
                />
              </Box>
            )}
          </>
        )}
      </Container>
    </Box>
  );
};

export default TempleList;
