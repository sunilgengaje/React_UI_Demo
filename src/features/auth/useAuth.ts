import { useCallback } from 'react';
import { useAppDispatch } from '../../hooks/reduxHooks';
import { setCredentials, logout as logoutAction } from './authSlice';
import { loginApi, logoutApi } from '../../api/auth.api';

/**
 * useAuth hook to perform login/logout.
 * Expectation: server uses httpOnly refresh cookie for refresh tokens.
 */
export function useAuth() {
  const dispatch = useAppDispatch();

  const login = useCallback(async (email: string, password: string) => {
    const data = await loginApi(email, password);
    // { accessToken, user }
    dispatch(setCredentials({ accessToken: data.accessToken, user: data.user }));
    localStorage.setItem('accessToken', data.accessToken); // Store token for fetch usage
    return data;
  }, [dispatch]);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } finally {
      dispatch(logoutAction());
    }
  }, [dispatch]);

  return { login, logout };
}
