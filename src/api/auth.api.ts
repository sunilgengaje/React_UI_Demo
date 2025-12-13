import api from './axiosClient';

export const loginApi = async (email: string, password: string) => {
  // Mock login for offline sale user
  if (email === 'sale' && password === 'sale123') {
    return {
      accessToken: 'offline-sale-token',
      user: { email: 'sale', role: 'offline' },
    };
  }
  // Server should set httpOnly refresh cookie and return access token + user
  const res = await api.post('/auth/login', { email, password }, { withCredentials: true });
  return res.data; // { accessToken, user }
};

export const logoutApi = async () => {
  await api.post('/auth/logout', {}, { withCredentials: true });
};

export const fetchMe = async () => {
  const res = await api.get('/auth/me');
  return res.data;
};
