import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Tab, Tabs, Paper, CircularProgress, Card, CardContent, Divider, Chip, Button, IconButton, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import api from '../api/axiosConfig';

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other} style={{ width: '100%' }}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const MyBookings = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [bookings, setBookings] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const [bookingsRes, donationsRes] = await Promise.all([
          api.get('/bookings/my?limit=50'),
          api.get('/donations/my?limit=50')
        ]);
        if (bookingsRes.data.success) setBookings(bookingsRes.data.data);
        if (donationsRes.data.success) setDonations(donationsRes.data.data);
      } catch (error) {
        toast.error('Failed to load your history.');
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const handleTabChange = (event, newValue) => setTabIndex(newValue);

  const promptCancel = (booking) => {
    setSelectedBooking(booking);
    setCancelModalOpen(true);
  };

  const confirmCancel = async () => {
    if (!selectedBooking) return;
    setCancelLoading(true);
    try {
      const res = await api.put(`/bookings/${selectedBooking._id}/cancel`, { reason: 'User requested cancellation' });
      toast.success(res.data.message);
      
      // Update local state
      setBookings(prev => prev.map(bk => bk._id === selectedBooking._id ? { ...bk, status: 'CANCELLED' } : bk));
      setCancelModalOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancelLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 10 }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  return (
    <Box sx={{ py: 6, minHeight: '80vh', backgroundColor: '#f4f6f8' }}>
      <Container maxWidth="md">
        <Typography variant="h4" fontWeight="bold" gutterBottom color="secondary.dark" sx={{ mb: 4 }}>
          My Sacred Journey
        </Typography>

        <Paper elevation={0} sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'transparent' }}>
          <Tabs value={tabIndex} onChange={handleTabChange} aria-label="user sections tabs" textColor="primary" indicatorColor="primary">
            <Tab label="My Bookings" id="tab-0" sx={{ fontWeight: 'bold' }} />
            <Tab label="My Donations" id="tab-1" sx={{ fontWeight: 'bold' }} />
          </Tabs>
        </Paper>

        <TabPanel value={tabIndex} index={0}>
          {bookings.length === 0 ? (
            <Paper elevation={0} sx={{ p: 4, textAlign: 'center', bgcolor: 'transparent', border: '1px dashed #ccc', borderRadius: 4, mt: 2 }}>
              <Typography color="text.secondary">You haven't booked any Darshan slots yet.</Typography>
            </Paper>
          ) : (
            bookings.map((booking) => (
              <Card key={booking._id} elevation={1} sx={{ mb: 3, borderRadius: 3, opacity: booking.status === 'CANCELLED' ? 0.7 : 1 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', pb: 2, mb: 2, flexWrap: 'wrap', gap: 1 }}>
                    <Typography variant="h6" fontWeight="bold" color="primary.main">
                      {booking.temple?.name || 'Unknown Temple'}
                    </Typography>
                    <Chip 
                      label={booking.status} 
                      color={booking.status === 'CONFIRMED' ? 'success' : booking.status === 'CANCELLED' ? 'error' : 'default'} 
                      size="small" 
                      sx={{ fontWeight: 'bold' }}
                    />
                  </Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography variant="body2"><strong>Booking ID:</strong> {booking.bookingNumber}</Typography>
                    {booking.slot ? (
                      <>
                        <Typography variant="body2"><strong>Date:</strong> {format(new Date(booking.visitDate), 'MMMM do, yyyy')}</Typography>
                        <Typography variant="body2"><strong>Time:</strong> {booking.visitTime} | <strong>Pooja:</strong> {booking.poojaType}</Typography>
                      </>
                    ) : (
                      <Typography variant="body2" color="error">Slot information unavailable</Typography>
                    )}
                    <Typography variant="body2"><strong>Persons:</strong> {booking.numberOfPersons} | <strong>Amount Paid:</strong> ₹{booking.totalAmount}</Typography>
                  </Box>

                  {booking.status === 'CONFIRMED' && (
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2, pt: 2, borderTop: '1px solid #eee' }}>
                      <Button 
                        color="error" 
                        startIcon={<DeleteIcon />} 
                        onClick={() => promptCancel(booking)}
                        sx={{ textTransform: 'none', fontWeight: 'bold' }}
                      >
                        Cancel Booking
                      </Button>
                    </Box>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabPanel>

        <TabPanel value={tabIndex} index={1}>
          {donations.length === 0 ? (
            <Paper elevation={0} sx={{ p: 4, textAlign: 'center', bgcolor: 'transparent', border: '1px dashed #ccc', borderRadius: 4, mt: 2 }}>
              <Typography color="text.secondary">You haven't made any donations yet. Your contributions help maintain our sacred sites.</Typography>
            </Paper>
          ) : (
            donations.map((donation) => (
              <Card key={donation._id} elevation={1} sx={{ mb: 3, borderRadius: 3 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography variant="h6" fontWeight="bold" color="secondary.dark">
                      {donation.temple?.name || 'Unknown Temple'}
                    </Typography>
                    <Typography variant="h6" color="primary.main" fontWeight="bold">
                      ₹{donation.amount}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, color: 'text.secondary' }}>
                    <Typography variant="body2"><strong>Date:</strong> {format(new Date(donation.createdAt), 'MMM do, yyyy')}</Typography>
                    <Typography variant="body2"><strong>Receipt No:</strong> {donation.receiptNumber}</Typography>
                    <Typography variant="body2"><strong>Type:</strong> {donation.donationType}</Typography>
                    {donation.message && <Typography variant="body2" sx={{ fontStyle: 'italic', mt: 1 }}>"{donation.message}"</Typography>}
                  </Box>
                </CardContent>
              </Card>
            ))
          )}
        </TabPanel>
      </Container>


      {/* Cancellation Dialog */}
      <Dialog open={cancelModalOpen} onClose={() => !cancelLoading && setCancelModalOpen(false)}>
        <DialogTitle sx={{ color: 'error.main', fontWeight: 'bold' }}>Cancel Booking</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to cancel your booking to <strong>{selectedBooking?.temple?.name}</strong> on <strong>{selectedBooking?.visitDate && format(new Date(selectedBooking.visitDate), 'MMM do, yyyy')}</strong>?
            <br/><br/>
            This action cannot be undone, and the seats will be returned to the pool.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setCancelModalOpen(false)} color="inherit" disabled={cancelLoading}>No, Keep It</Button>
          <Button onClick={confirmCancel} color="error" variant="contained" disabled={cancelLoading} sx={{ px: 3 }}>
            {cancelLoading ? <CircularProgress size={24} color="inherit" /> : 'Yes, Cancel'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MyBookings;
