import React, { useEffect, useState } from 'react';
import {
  Box, Typography, List, ListItem, ListItemText, ListItemIcon,
  Chip, CircularProgress, Alert, Paper, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Divider, Badge, Avatar
} from '@mui/material';
import AssignmentIcon from '@mui/icons-material/Assignment';
import EscalatorWarningIcon from '@mui/icons-material/EscalatorWarning';
import OutboxIcon from '@mui/icons-material/Outbox';
import { interventionsApi, bookingsApi } from '../api/client';
import { Intervention } from '../types';

import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';

const InterventionWorkbench: React.FC = () => {
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedAction, setSelectedAction] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Intervention | null>(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchInterventions();
  }, []);

  const fetchInterventions = async () => {
    try {
      const result = await interventionsApi.getInterventions();
      setInterventions(result);
    } catch (error) {
      console.error('Failed to fetch interventions', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (booking: Intervention, action: string) => {
    setSelectedBooking(booking);
    setSelectedAction(action);
    setNotes('');
    setOpenDialog(true);
  };

  const confirmAction = async () => {
    if (selectedBooking) {
      await bookingsApi.updateIntervention(selectedBooking.booking_id, selectedAction, notes);
      setOpenDialog(false);
      fetchInterventions();
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'RED':
        return <ErrorIcon color="error" />;
      case 'AMBER':
        return <WarningIcon color="warning" />;
      default:
        return <CheckCircleIcon color="success" />;
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Intervention Workbench
      </Typography>
      <Typography variant="body2" color="textSecondary" gutterBottom>
        Bookings requiring action, with recommended interventions
      </Typography>

      <Paper sx={{ mt: 3, p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Booking Intervention List
        </Typography>
        <Typography variant="body2" color="error" sx={{ mb: 2 }}>
          {interventions.length} intervention{interventions.length !== 1 ? 's' : ''} required
        </Typography>

        {loading ? (
          <CircularProgress />
        ) : (
          <List>
            {interventions.map((item, index) => (
              <React.Fragment key={item.booking_id}>
                <ListItem
                  sx={{
                    borderLeft: 4,
                    borderColor: item.risk_level === 'RED' ? 'error.main' : 'warning.main',
                    mb: 1,
                    borderRadius: 1,
                    bgcolor: 'background.paper',
                    boxShadow: 1,
                  }}
                >
                  <ListItemIcon>
                    <Badge badgeContent={index + 1} color="primary">
                      {getRiskIcon(item.risk_level)}
                    </Badge>
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography fontWeight={600}>
                          {item.booking_id.slice(0, 8)}
                        </Typography>
                        <Chip
                          label={item.risk_level}
                          size="small"
                          color={item.risk_level === 'RED' ? 'error' : 'warning'}
                        />
                        <Chip
                          label={`${item.conversion_score}%`}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    }
                    secondary={
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="body2">
                          <strong>Risk Type:</strong> {item.risk_factors.join('; ')}
                        </Typography>
                        <Typography variant="body2" color="primary">
                          <strong>Recommended:</strong> {item.recommended_intervention}
                        </Typography>
                      </Box>
                    }
                  />
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 140 }}>
                    <Button
                      size="small"
                      variant="contained"
                      color="primary"
                      startIcon={<AssignmentIcon />}
                      onClick={() => handleAction(item, 'FOLLOW_UP')}
                    >
                      Assign
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="secondary"
                      startIcon={<EscalatorWarningIcon />}
                      onClick={() => handleAction(item, 'ESCALATE')}
                    >
                      Escalate
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      startIcon={<OutboxIcon />}
                      onClick={() => handleAction(item, 'RELEASE')}
                    >
                      Release
                    </Button>
                  </Box>
                </ListItem>
                {index < interventions.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        )}
      </Paper>

      {/* Action Confirmation Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedAction === 'RELEASE' ? 'Release Unit' : selectedAction === 'ESCALATE' ? 'Escalate Case' : 'Assign & Follow Up'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            {selectedBooking && (
              <>
                <strong>Booking:</strong> {selectedBooking.booking_id.slice(0, 8)} - {selectedBooking.unit_number}
                <br />
                <strong>Buyer:</strong> {selectedBooking.buyer_name}
              </>
            )}
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add comments for the record..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={confirmAction}
            variant="contained"
            color={selectedAction === 'RELEASE' ? 'error' : 'primary'}
          >
            Confirm {selectedAction}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default InterventionWorkbench;