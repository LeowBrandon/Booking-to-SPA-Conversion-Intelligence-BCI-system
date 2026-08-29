import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import Dashboard from './components/Dashboard';
import BookingRegister from './components/BookingRegister';
import ConversionProbability from './components/ConversionProbability';
import InterventionWorkbench from './components/InterventionWorkbench';
import ExceptionCenter from './components/ExceptionCenter';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#f57c00',
    },
    error: {
      main: '#d32f2f',
    },
    success: {
      main: '#388e3c',
    },
    warning: {
      main: '#f57c00',
    },
  },
  typography: {
    fontFamily: 'Roboto, sans-serif',
    h4: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 500,
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          {/* Sidebar would go here */}
          <main style={{ flexGrow: 1, padding: '24px', backgroundColor: '#f5f5f5' }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/bookings" element={<BookingRegister />} />
              <Route path="/bookings/:id" element={<ConversionProbability />} />
              <Route path="/interventions" element={<InterventionWorkbench />} />
              <Route path="/exceptions" element={<ExceptionCenter />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;