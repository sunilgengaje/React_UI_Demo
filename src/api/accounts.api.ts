import api from './axiosClient';

export const fetchAccounts = async () => {
  const { data } = await api.get('/accounts');
  return data;
};
