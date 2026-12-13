// client/src/api/client.js
import axios from 'axios';
import { io } from 'socket.io-client';

export const API_BASE_URL = 'http://localhost:5000/api';
export const SOCKET_URL = 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_BASE_URL,
});

// Har request ke saath JWT token auto-attach karne ke liye
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fd_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const socket = io(SOCKET_URL, {
  autoConnect: true,
});