import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { UserProvider } from './contexts/UserContext';
import appRouter from './router';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <UserProvider>
        <RouterProvider router={appRouter} />
      </UserProvider>
    </AuthProvider>
  );
};

export default App;