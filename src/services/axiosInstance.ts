import axios from 'axios';
import { BASE_URL } from '../constants/config';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // send and store cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  config => {
    // No need to manually add session ID; withCredentials handles it
    return config;
  },
  error => Promise.reject(error)
);

export default axiosInstance;
