import axios from 'axios';

// Use Vite environment variable VITE_API_BASE to point to the backend API.
// If not set, default to '/api' which works for local dev when backend is served
// from the same origin (eg. during local development).
const API_BASE = import.meta.env.VITE_API_BASE || '/api';
const API = axios.create({ baseURL: API_BASE });
export function setToken(token){ API.defaults.headers.common['Authorization'] = `Bearer ${token}`; }
export default API;
