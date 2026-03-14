import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Container, Paper, CircularProgress, Alert } from '@mui/material';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loadingLocal, setLoadingLocal] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoadingLocal(true);
    setErrorMsg(null);
    try {
      await login(formData.email, formData.password);
      toast.success('Successfully logged in! \uD83D\uDE4F');
      navigate(from, { replace: true });
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to login. Please try again.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoadingLocal(false);
    }
  };

  return (
    <Container component="main" maxWidth="xs" sx={{ mt: 8, mb: 8 }}>
      <Paper elevation={3} sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: 4 }}>
        <Typography component="h1" variant="h4" fontWeight="bold" sx={{ color: 'primary.main', mb: 1 }}>
          DarshanEase
        </Typography>
        <Typography variant="h6" sx={{ mb: 3 }}>
          Sign in to your account
        </Typography>

        {errorMsg && <Alert severity="error" sx={{ width: '100%', mb: 2 }}>{errorMsg}</Alert>}

        <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
            autoFocus
            value={formData.email}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
            sx={{ mb: 3 }}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={loadingLocal}
            sx={{ py: 1.5, fontSize: '1.1rem', fontWeight: 'bold', mb: 2, borderRadius: 2 }}
          >
            {loadingLocal ? <CircularProgress size={24} color="inherit" /> : 'Log In'}
          </Button>

          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Link to="/register" style={{ color: '#ff6b00', textDecoration: 'none', fontWeight: 'bold' }}>
              {"Don't have an account? Sign Up"}
            </Link>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default Login;
