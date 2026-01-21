import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { QueryClientProvider } from '@tanstack/react-query';
import { store } from './app/store';
import { logout } from './features/auth/authSlice';
import { queryClient } from './app/queryClient';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/ProtectedRoute';
import './index.css';
import './styles/theme.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'


ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  </React.StrictMode>,
);
