import React, { useEffect, useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Alert, CircularProgress,
  Chip, LinearProgress, List, ListItem, ListItemText, Divider
} from '@mui/material';
import { dashboardApi } from '../api/client';
import { DashboardData } from '../types';

const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const result = await dashboardApi.getDashboard();
      setData(result);
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <CircularProgress />;
  if (!data) return <Alert severity="error">Failed to load dashboard</Alert>;

  const total = data.risk_distribution.RED + data.risk_distribution.AMBER + data.risk_distribution.GREEN;
  const redPct = (data.risk_distribution.RED / total) * 100;
  const amberPct = (data.risk_distribution.AMBER / total) * 100;
  const greenPct = (data.risk_distribution.GREEN / total) * 100;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Today's Booking Health
      </Typography>
      <Typography variant="body2" color="textSecondary" gutterBottom>
        Live view of all bookings across Sales, Credit, and Legal
      </Typography>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">Active Bookings</Typography>
              <Typography variant="h3" color="primary">
                {data.total_active_bookings}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Total: {data.total_bookings} | Converted: {data.converted}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">Units at Risk</Typography>
              <Typography variant="h3" color="error">
                {data.units_at_risk}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Need immediate action
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">Expected SPA Cash Flow</Typography>
              <Typography variant="h5" color="success.main">
                RM {data.expected_spa_cashflow.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Based on 60%+ conversion scores
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">Projects</Typography>
              <Typography variant="h4">
                {data.projects.length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {data.projects.join(', ')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Risk Distribution */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Risk Distribution
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2">RED (Critical)</Typography>
                <LinearProgress variant="determinate" value={redPct} color="error" sx={{ mb: 2 }} />
                <Typography variant="body2">AMBER (Monitor)</Typography>
                <LinearProgress variant="determinate" value={amberPct} color="warning" sx={{ mb: 2 }} />
                <Typography variant="body2">GREEN (On Track)</Typography>
                <LinearProgress variant="determinate" value={greenPct} color="success" />
              </Box>
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-around' }}>
                <Chip label={`RED: ${data.risk_distribution.RED}`} color="error" />
                <Chip label={`AMBER: ${data.risk_distribution.AMBER}`} color="warning" />
                <Chip label={`GREEN: ${data.risk_distribution.GREEN}`} color="success" />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Conversion Probability Distribution
              </Typography>
              <List>
                <ListItem>
                  <ListItemText primary="High (70%+)" secondary={`${data.score_distribution.high} bookings`} />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemText primary="Medium (40-69%)" secondary={`${data.score_distribution.medium} bookings`} />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemText primary="Low (<40%)" secondary={`${data.score_distribution.low} bookings`} />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;