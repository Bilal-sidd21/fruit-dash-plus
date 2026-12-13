// client/src/api/client.js
import axios from 'axios';
import { io } from 'socket.io-client';

const origin =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000' : window.location.origin);

const cleanOrigin = origin.replace(/\/+$/, '');

export const API_BASE_URL = cleanOrigin.endsWith('/api')
  ? cleanOrigin
  : `${cleanOrigin}/api`;

export const SOCKET_URL = cleanOrigin.endsWith('/api')
  ? cleanOrigin.slice(0, -4)
  : cleanOrigin;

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