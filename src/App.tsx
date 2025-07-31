import React, { useState, useEffect } from 'react';
import { authService } from './services/authService';
import { ToastProvider } from './contexts/ToastContext';
import LoginPage from './components/auth/LoginPage/LoginPage';
import Dashboard from './components/dashboard/Dashboard';
import DashboardHome from './components/dashboard/DashboardHome';
import './styles/global.scss';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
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

  const handleLogin = () => setIsAuthenticated(true);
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
    <BrowserRouter>
      <ToastProvider>
        <div className="app">
          <Routes>
            {!isAuthenticated ? (
              <>
                <Route path="*" element={<LoginPage onLogin={handleLogin} />} />
              </>
            ) : (
              <>
                {/* <Route path="/" element={<DashboardHome />} /> */}
                <Route path="/*" element={<Dashboard />} />
                {/* You could also add a logout route if needed */}
              </>
            )}
          </Routes>
        </div>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
