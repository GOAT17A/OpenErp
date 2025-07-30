import React, { useState, useEffect } from 'react';
import { authService } from './services/authService';
import { ToastProvider } from './contexts/ToastContext';
import LoginPage from './components/auth/LoginPage/LoginPage';
import Dashboard from './components/dashboard/Dashboard';
import './styles/global.scss';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const checkAuth = async () => {
      try {
        const isLoggedIn = authService.isLoggedIn();
        setIsAuthenticated(isLoggedIn);
      } catch (error) {
        console.error('Auth check failed:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    authService.logout();
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return (
      <div className="app">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading LocalEdge ERP...</p>
        </div>
      </div>
    );
  }

  return (
    <ToastProvider>
      <div className="app">
        {isAuthenticated ? (
          <Dashboard />
        ) : (
          <LoginPage onLogin={handleLogin} />
        )}
      </div>
    </ToastProvider>
  );
}

export default App;