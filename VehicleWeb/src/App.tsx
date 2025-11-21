import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { UserProvider } from './contexts/UserContext';
import { ToastProvider } from './contexts/ToastContext';
import GlobalToast from './components/GlobalToast';
import appRouter from './router';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <UserProvider>
        <ToastProvider>
          <RouterProvider router={appRouter} />
          <GlobalToast />
        </ToastProvider>
      </UserProvider>
    </AuthProvider>
  );
};

export default App;