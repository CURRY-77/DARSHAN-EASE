import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Grid, Paper, CardMedia, Divider, Chip, Button, List, ListItem, ListItemIcon, ListItemText, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions, TextField, DialogContentText } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import WcIcon from '@mui/icons-material/Wc';
import AssignmentIcon from '@mui/icons-material/Assignment';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';

const TempleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [temple, setTemple] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  // Booking Modal State
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [persons, setPersons] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Donation Modal State
  const [donationModalOpen, setDonationModalOpen] = useState(false);
  const [donationAmount, setDonationAmount] = useState('');
  const [donationLoading, setDonationLoading] = useState(false);

  useEffect(() => {
    const fetchTempleData = async () => {
      try {
        const [templeRes, slotsRes] = await Promise.all([
          api.get(`/temples/${id}`),
          api.get(`/slots/temple/${id}`)
        ]);

        if (templeRes.data.success) {
          setTemple(templeRes.data.data);
        }
        if (slotsRes.data.success) {
          const activeSlots = slotsRes.data.data.filter(s => s.status !== 'CANCELLED');
          setSlots(activeSlots);
        }
      } catch (error) {
        toast.error('Failed to load temple details.');
      } finally {
        setLoading(false);
      }
    };
    fetchTempleData();
  }, [id]);

  const handleBookSlotClick = (slot) => {
    if (!user) {
      toast.info('Please log in to book a darshan slot.');
      navigate('/login', { state: { from: { pathname: `/temples/${id}` } } });
      return;
    }
    setSelectedSlot(slot);
    setPersons(1);
    setBookingModalOpen(true);
  };

  const submitBooking = async () => {
    if (persons < 1 || persons > 10) {
      toast.error('Number of persons must be between 1 and 10');
      return;
    }
    setBookingLoading(true);
    try {
      const res = await api.post('/bookings', {
        temple: id,
        slot: selectedSlot._id,
        numberOfPersons: persons,
        specialRequests: '',
        contactInfo: {
          name: user.name,
          phone: user.phone || '9999999999',
          email: user.email
        }
      });
      toast.success(res.data.message);
      setBookingModalOpen(false);
      
      // Update local slots to reflect decremented seats
      setSlots(prev => prev.map(s => {
        if (s._id === selectedSlot._id) {
          const newSeats = s.availableSeats - persons;
          return { ...s, availableSeats: newSeats, status: newSeats <= 0 ? 'FULL' : 'ACTIVE' };
        }
        return s;
      }));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleDonationClick = () => {
    if (!user) {
      toast.info('Please log in to make a donation.');
      navigate('/login', { state: { from: { pathname: `/temples/${id}` } } });
      return;
    }
    setDonationAmount('');
    setDonationModalOpen(true);
  };

  const submitDonation = async () => {
    if (!donationAmount || Number(donationAmount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    setDonationLoading(true);
    try {
      const res = await api.post('/donations', {
        temple: id,
        amount: Number(donationAmount),
        donationType: 'GENERAL',
        message: 'Online Donation',
        isAnonymous: false,
      });
      toast.success(res.data.message);
      setDonationModalOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Donation failed');
    } finally {
      setDonationLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 10 }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  if (!temple) {
    return (
      <Container sx={{ py: 10, textAlign: 'center' }}>
        <Typography variant="h4" color="error">Temple Not Found</Typography>
      </Container>
    );
  }

  // Group slots by date for rendering
  const groupedSlots = slots.reduce((acc, slot) => {
    const key = new Date(slot.date).toLocaleDateString();
    if (!acc[key]) acc[key] = [];
    acc[key].push(slot);
    return acc;
  }, {});

  return (
    <Box sx={{ bgcolor: '#f8f9fa', minHeight: '100vh', pb: 10 }}>
      {/* Hero Image */}
      <Box sx={{ width: '100%', height: { xs: 300, md: 400 }, overflow: 'hidden' }}>
        <CardMedia
          component="img"
          src={temple.images && temple.images[0] ? temple.images[0].url : 'https://images.unsplash.com/photo-1601314002592-b8734bca6604'}
          alt={temple.name}
          sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </Box>

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ mt: { xs: -6, md: -10 }, position: 'relative', zIndex: 1 }}>
        <Grid container spacing={4}>
          {/* Left Column - Details */}
          <Grid item xs={12} md={8}>
            <Paper elevation={4} sx={{ p: { xs: 3, md: 5 }, borderRadius: 4, mb: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                  <Typography variant="h3" fontWeight="bold" gutterBottom color="secondary.dark" sx={{ fontSize: { xs: '2rem', md: '2.5rem' } }}>
                    {temple.name}
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                    {temple.tags?.map((tag, idx) => (
                      <Chip key={idx} label={tag} color="primary" variant="outlined" size="small" sx={{ fontWeight: 'bold' }} />
                    ))}
                  </Box>
                </Box>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  startIcon={<VolunteerActivismIcon />}
                  onClick={handleDonationClick}
                  sx={{ borderRadius: 8, px: 3, py: 1.5, fontWeight: 'bold' }}
                >
                  Donate
                </Button>
              </Box>

              <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.8, my: 4, fontSize: '1.1rem' }}>
                {temple.description}
              </Typography>

              <Divider sx={{ my: 4 }} />

              <Typography variant="h5" fontWeight="bold" gutterBottom color="secondary.dark">
                Information & Guidelines
              </Typography>
              <List sx={{ color: 'text.secondary' }}>
                <ListItem disablePadding sx={{ mb: 2 }}>
                  <ListItemIcon><LocationOnIcon sx={{ color: '#ff6b00' }} /></ListItemIcon>
                  <ListItemText primary="Location" secondary={`${temple.location?.address}, ${temple.location?.city}, ${temple.location?.state} - ${temple.location?.pincode}`} />
                </ListItem>
                <ListItem disablePadding sx={{ mb: 2 }}>
                  <ListItemIcon><WcIcon sx={{ color: '#ff6b00' }} /></ListItemIcon>
                  <ListItemText primary="Main Deity" secondary={temple.deity} />
                </ListItem>
                <ListItem disablePadding sx={{ mb: 2 }}>
                  <ListItemIcon><AccessTimeIcon sx={{ color: '#ff6b00' }} /></ListItemIcon>
                  <ListItemText 
                    primary="Timings" 
                    secondary={`Morning: ${temple.timings?.morning?.open} - ${temple.timings?.morning?.close} | Evening: ${temple.timings?.evening?.open} - ${temple.timings?.evening?.close}`} 
                  />
                </ListItem>
                <ListItem disablePadding sx={{ mb: 2 }}>
                  <ListItemIcon><AssignmentIcon sx={{ color: '#ff6b00' }} /></ListItemIcon>
                  <ListItemText primary="Dress Code" secondary={temple.dressCode} />
                </ListItem>
              </List>
            </Paper>
          </Grid>

          {/* Right Column - Booking Slots */}
          <Grid item xs={12} md={4}>
            <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
              Available Darshan & Pooja Slots
            </Typography>
            
            {Object.keys(groupedSlots).length === 0 ? (
              <Paper elevation={0} sx={{ p: 4, textAlign: 'center', bgcolor: 'transparent', border: '1px dashed #ccc', borderRadius: 4 }}>
                <Typography color="text.secondary">No upcoming slots currently managed online for this temple.</Typography>
              </Paper>
            ) : (
              Object.keys(groupedSlots).map(dateKey => (
                <Box key={dateKey} sx={{ mb: 4 }}>
                  <Typography variant="h6" color="primary.main" fontWeight="bold" gutterBottom>
                    {format(new Date(groupedSlots[dateKey][0].date), 'EEEE, MMM do, yyyy')}
                  </Typography>
                  <Grid container spacing={2}>
                    {groupedSlots[dateKey].map(slot => (
                      <Grid item xs={12} key={slot._id}>
                        <Paper 
                          elevation={1} 
                          sx={{ 
                            p: 2, 
                            display: 'flex', 
                            flexDirection: 'column', 
                            borderRadius: 3, 
                            borderLeft: `6px solid ${slot.status === 'FULL' ? '#f44336' : '#4caf50'}`,
                            transition: '0.2s',
                            '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 }
                          }}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="subtitle1" fontWeight="bold">
                              {slot.startTime} - {slot.endTime}
                            </Typography>
                            <Typography variant="subtitle1" fontWeight="bold" color="secondary.dark">
                              ₹{slot.price}
                            </Typography>
                          </Box>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            {slot.poojaType} {slot.isSpecialDarshan && <Chip label="Special" size="small" color="secondary" sx={{ ml: 1, height: 20 }} />}
                          </Typography>
                          
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                            <Typography variant="body2" color={slot.status === 'FULL' ? 'error' : 'success.main'} fontWeight="bold">
                              {slot.status === 'FULL' ? 'Sold Out' : `${slot.availableSeats} seats left`}
                            </Typography>
                            <Button 
                              variant={slot.status === 'FULL' ? 'outlined' : 'contained'} 
                              size="small" 
                              disabled={slot.status === 'FULL'} 
                              onClick={() => handleBookSlotClick(slot)}
                              startIcon={<ConfirmationNumberIcon />}
                              sx={{ borderRadius: 6, textTransform: 'none' }}
                            >
                              {slot.status === 'FULL' ? 'Waitlist' : 'Book'}
                            </Button>
                          </Box>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              ))
            )}
          </Grid>
        </Grid>
      </Container>


      {/* Booking Confirmation Modal */}
      <Dialog open={bookingModalOpen} onClose={() => !bookingLoading && setBookingModalOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 'bold', color: 'primary.main' }}>Confirm Booking</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            You are booking Darshan at <strong>{temple.name}</strong>.
          </DialogContentText>
          {selectedSlot && (
            <Paper elevation={0} sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 2, mb: 3 }}>
              <Typography variant="body2"><strong>Date:</strong> {format(new Date(selectedSlot.date), 'MMM do, yyyy')}</Typography>
              <Typography variant="body2"><strong>Time:</strong> {selectedSlot.startTime} - {selectedSlot.endTime}</Typography>
              <Typography variant="body2"><strong>Pooja:</strong> {selectedSlot.poojaType}</Typography>
              <Typography variant="body2"><strong>Price per person:</strong> ₹{selectedSlot.price}</Typography>
            </Paper>
          )}
          <TextField
            autoFocus
            margin="dense"
            label="Number of Persons"
            type="number"
            fullWidth
            variant="outlined"
            InputProps={{ inputProps: { min: 1, max: 10 } }}
            value={persons}
            onChange={(e) => setPersons(Number(e.target.value))}
            sx={{ mb: 2 }}
          />
          {selectedSlot && (
            <Typography variant="h6" align="right" fontWeight="bold">
              Total Amount: ₹{(selectedSlot.price * persons).toFixed(2)}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setBookingModalOpen(false)} color="inherit" disabled={bookingLoading}>Cancel</Button>
          <Button onClick={submitBooking} variant="contained" color="primary" disabled={bookingLoading || persons < 1 || persons > (selectedSlot?.availableSeats || 0)} sx={{ px: 3 }}>
            {bookingLoading ? <CircularProgress size={24} color="inherit" /> : 'Confirm & Pay'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Donation Modal */}
      <Dialog open={donationModalOpen} onClose={() => !donationLoading && setDonationModalOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 'bold', color: 'primary.main' }}>Make a Donation</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 3 }}>
            Your generous contribution to <strong>{temple.name}</strong> supports temple maintenance and charitable activities.
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            label="Donation Amount (₹)"
            type="number"
            fullWidth
            variant="outlined"
            InputProps={{ inputProps: { min: 1 } }}
            value={donationAmount}
            onChange={(e) => setDonationAmount(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setDonationModalOpen(false)} color="inherit" disabled={donationLoading}>Cancel</Button>
          <Button onClick={submitDonation} variant="contained" color="primary" sx={{ px: 3 }} disabled={donationLoading}>
            {donationLoading ? <CircularProgress size={24} color="inherit" /> : 'Donate Now'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default TempleDetail;
