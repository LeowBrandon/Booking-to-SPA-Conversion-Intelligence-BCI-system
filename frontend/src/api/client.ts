import axios from 'axios';

const API_URL = 'http://localhost:8001/api';

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const dashboardApi = {
  getDashboard: async () => {
    const response = await client.get('/dashboard');
    return response.data;
  },
};

export const bookingsApi = {
  getBookings: async (params?: any) => {
    const response = await client.get('/bookings', { params });
    return response.data;
  },
  getBookingDetail: async (id: string) => {
    const response = await client.get(`/bookings/${id}`);
    return response.data;
  },
  updateIntervention: async (id: string, action: string, notes?: string) => {
    const response = await client.post(`/bookings/${id}/intervene`, {
      action,
      notes,
    });
    return response.data;
  },
};

export const exceptionsApi = {
  getExceptions: async () => {
    const response = await client.get('/exceptions');
    return response.data;
  },
};

export const interventionsApi = {
  getInterventions: async () => {
    const response = await client.get('/interventions');
    return response.data;
  },
};