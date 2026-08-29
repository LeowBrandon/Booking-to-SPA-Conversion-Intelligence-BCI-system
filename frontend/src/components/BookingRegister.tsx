import React, { useEffect, useState } from 'react';
import {
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, TextField, MenuItem, CircularProgress, Alert, Typography,
  TablePagination
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { bookingsApi } from '../api/client';
import { Booking } from '../types';

const BookingRegister: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState('');
  const [status, setStatus] = useState('');
  const [risk, setRisk] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, [project, status, risk, search]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (project) params.project = project;
      if (status) params.status = status;
      if (risk) params.risk = risk;
      if (search) params.search = search;
      
      const result = await bookingsApi.getBookings(params);
      setBookings(result);
    } catch (error) {
      console.error('Failed to fetch bookings', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskChip = (level: string) => {
    switch (level) {
      case 'RED':
        return <Chip label="RED" color="error" size="small" />;
      case 'AMBER':
        return <Chip label="AMBER" color="warning" size="small" />;
      default:
        return <Chip label="GREEN" color="success" size="small" />;
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Booking Register
      </Typography>
      <Typography variant="body2" color="textSecondary" gutterBottom>
        Unified view of all bookings across Sales, Credit, and Legal
      </Typography>

      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, mt: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          select
          label="Project"
          value={project}
          onChange={(e) => setProject(e.target.value)}
          size="small"
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All Projects</MenuItem>
          <MenuItem value="Tower A">Tower A</MenuItem>
          <MenuItem value="Tower B">Tower B</MenuItem>
        </TextField>
        <TextField
          select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          size="small"
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All Statuses</MenuItem>
          <MenuItem value="Active">Active</MenuItem>
          <MenuItem value="Pending Loan">Pending Loan</MenuItem>
          <MenuItem value="Docs Required">Docs Required</MenuItem>
          <MenuItem value="SPA Ready">SPA Ready</MenuItem>
          <MenuItem value="Converted">Converted</MenuItem>
          <MenuItem value="Released">Released</MenuItem>
        </TextField>
        <TextField
          select
          label="Risk"
          value={risk}
          onChange={(e) => setRisk(e.target.value)}
          size="small"
          sx={{ minWidth: 130 }}
        >
          <MenuItem value="">All Risks</MenuItem>
          <MenuItem value="RED">RED</MenuItem>
          <MenuItem value="AMBER">AMBER</MenuItem>
          <MenuItem value="GREEN">GREEN</MenuItem>
        </TextField>
        <TextField
          label="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          placeholder="Search buyer, unit..."
          sx={{ minWidth: 250 }}
        />
      </Box>

      {loading ? (
        <CircularProgress />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Unit</TableCell>
                <TableCell>Buyer</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Loan Status</TableCell>
                <TableCell>Legal Status</TableCell>
                <TableCell>Docs %</TableCell>
                <TableCell>Score</TableCell>
                <TableCell>Risk</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {bookings.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((booking) => (
                <TableRow
                  key={booking.booking_id}
                  hover
                  onClick={() => navigate(`/bookings/${booking.booking_id}`)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell>{booking.booking_id.slice(0, 8)}</TableCell>
                  <TableCell>{booking.unit_number}</TableCell>
                  <TableCell>{booking.buyer_name}</TableCell>
                  <TableCell>{booking.status}</TableCell>
                  <TableCell>
                    <Chip label={booking.loan_status} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>{booking.legal_status}</TableCell>
                  <TableCell>{booking.documents_received_percentage}%</TableCell>
                  <TableCell>
                    <Typography fontWeight={600} color={booking.conversion_score >= 70 ? 'success.main' : booking.conversion_score >= 40 ? 'warning.main' : 'error.main'}>
                      {booking.conversion_score}%
                    </Typography>
                  </TableCell>
                  <TableCell>{getRiskChip(booking.risk_level)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={bookings.length}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
          />
        </TableContainer>
      )}
    </Box>
  );
};

export default BookingRegister;