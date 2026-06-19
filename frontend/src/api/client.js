import axios from 'axios';

const client = axios.create({
  baseURL: 'http://localhost:5000',
  timeout: 60000,
});

client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('nova_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (err) => Promise.reject(err)
);

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('nova_token');
      localStorage.removeItem('nova_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default client;