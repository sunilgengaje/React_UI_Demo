import axios from 'axios';
import { store } from '../app/store';
import { setToken, logout } from '../features/auth/authSlice';

/**
 * Axios instance with Authorization header injection and refresh flow.
 * The refresh token is assumed to be stored as httpOnly cookie set by the server.
 */
const api = axios.create({
  baseURL: '', // Use Vite proxy for API calls
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// request interceptor — attach access token from redux
api.interceptors.request.use((config) => {
  const state = store.getState();
  const token = state.auth.accessToken;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// response interceptor — handle 401: try refresh
let isRefreshing = false;
let queue: {
  resolve: (value?: unknown) => void;
  reject: (reason: Error) => void;
}[] = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  queue.forEach((p) => {
    if (error) p.reject(error);
    else p.resolve(token);
  });
  queue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;
    if (err.response?.status === 401 && !originalRequest?._retry) {
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          queue.push({ resolve: resolve as unknown as (value?: unknown) => void, reject });
        })
          .then((token: string) => {
            originalRequest.headers['Authorization'] = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((e: Error) => Promise.reject(e));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // call refresh endpoint - server uses httpOnly refresh cookie to issue new access token
        const response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true },
        );
        const newToken = response.data.accessToken;
        store.dispatch(setToken(newToken));
        api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        processQueue(null, newToken);
        return api(originalRequest);
      } catch (error) {
        processQueue(error as Error, null);
        store.dispatch(logout());
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(err);
  },
);

export default api;
