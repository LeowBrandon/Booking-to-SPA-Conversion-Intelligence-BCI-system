import React, { useEffect, useState } from 'react';
import {
  Box, CircularProgress, Typography, Card, CardContent, Divider,
  Alert, List, ListItem, ListItemIcon, ListItemText, Chip, Button,
  LinearProgress, Grid, Paper
} from '@mui/material';
import { useParams } from 'react-router-dom';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import { bookingsApi } from '../api/client';
import { BookingDetail } from '../types';

const ConversionProbability: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchBooking(id);
    }
  }, [id]);

  const fetchBooking = async (bookingId: string) => {
    try {
      const result = await bookingsApi.getBookingDetail(bookingId);
      setBooking(result);
    } catch (error) {
      console.error('Failed to fetch booking detail', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return '#388e3c';
    if (score >= 40) return '#f57c00';
    return '#d32f2f';
  };

  if (loading) return <CircularProgress />;
  if (!booking) return <Alert severity="error">Booking not found</Alert>;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Booking Conversion Analytics
      </Typography>

      <Grid container spacing={3}>
        {/* Left Column - Booking Info */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6">Booking Information</Typography>
              <Divider sx={{ my: 2 }} />
              <Typography><strong>Unit:</strong> {booking.unit_number}</Typography>
              <Typography><strong>Buyer:</strong> {booking.buyer_name}</Typography>
              <Typography><strong>Project:</strong> {booking.project_name}</Typography>
              <Typography><strong>Booking Date:</strong> {new Date(booking.booking_date).toLocaleDateString()}</Typography>
              <Typography><strong>Booking Fee:</strong> RM {booking.booking_fee.toLocaleString()}</Typography>
              <Typography><strong>Status:</strong> {booking.status}</Typography>
              <Typography sx={{ mt: 2 }}><strong>Loan Status:</strong> {booking.loan_status}</Typography>
              <Typography><strong>Bank:</strong> {booking.bank_name || 'N/A'}</Typography>
              <Typography><strong>Legal Status:</strong> {booking.legal_status}</Typography>
              <Typography><strong>SPA Target:</strong> {booking.spa_target_date ? new Date(booking.spa_target_date).toLocaleDateString() : 'N/A'}</Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Center Column - Score */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h6" gutterBottom>
                Conversion Probability
              </Typography>
              <Box sx={{ position: 'relative', display: 'inline-flex', mt: 2 }}>
                <CircularProgress
                  variant="determinate"
                  value={booking.conversion_score}
                  size={120}
                  thickness={5}
                  style={{ color: getScoreColor(booking.conversion_score) }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 0,
                    right: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Typography variant="h4" component="div" color="textSecondary">
                    {booking.conversion_score}%
                  </Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>
                Score Breakdown
              </Typography>
              {Object.entries(booking.score_breakdown).map(([key, value]) => (
                <Box key={key} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">
                      {key.replace(/_/g, ' ').toUpperCase()} (Weight: {value.weight}%)
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {value.score} / 100
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={value.score}
                    color={value.score >= 70 ? 'success' : value.score >= 40 ? 'warning' : 'error'}
                    sx={{ mt: 0.5, height: 6, borderRadius: 3 }}
                  />
                  <Typography variant="caption" color="textSecondary">
                    Contribution: {value.contribution}%
                  </Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column - Risk Factors & Intervention */}
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Risk Factors
              </Typography>
              <List dense>
                {booking.risk_factors.map((risk, index) => (
                  <ListItem key={index}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      {booking.risk_level === 'RED' ? (
                        <ErrorIcon color="error" fontSize="small" />
                      ) : (
                        <WarningIcon color="warning" fontSize="small" />
                      )}
                    </ListItemIcon>
                    <ListItemText primary={risk} />
                  </ListItem>
                ))}
              </List>
              {booking.risk_factors.length === 0 && (
                <Alert severity="success" icon={<CheckCircleIcon />}>
                  No risk factors identified
                </Alert>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recommended Intervention
              </Typography>
              <Alert
                severity={booking.risk_level === 'RED' ? 'error' : booking.risk_level === 'AMBER' ? 'warning' : 'success'}
                sx={{ whiteSpace: 'pre-wrap' }}
              >
                {booking.recommended_intervention}
              </Alert>
              <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Button size="small" variant="contained" color="primary">
                  Assign
                </Button>
                <Button size="small" variant="outlined" color="secondary">
                  Escalate
                </Button>
                <Button size="small" variant="outlined" color="error">
                  Release
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ConversionProbability;