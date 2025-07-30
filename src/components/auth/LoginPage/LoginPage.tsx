import React, { useState } from 'react';
import { Grid } from 'lucide-react';
import { authService, LoginCredentials } from '../../../services/authService';
import { useToast } from '../../../contexts/ToastContext';
import './LoginPage.scss';

interface LoginPageProps {
  onLogin: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [credentials, setCredentials] = useState<LoginCredentials>({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const { showSuccess, showError } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await authService.login(credentials);
      showSuccess('Login Successful', 'Welcome to LocalEdge ERP!');
      onLogin();
    } catch (err) {
      setError('Invalid email or password');
      showError('Login Failed', 'Please check your credentials and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!credentials.email) {
      setError('Please enter your email address');
      return;
    }

    setIsLoading(true);
    try {
      await authService.resetPassword(credentials.email);
      setShowResetPassword(false);
      setError('');
      showSuccess('Reset Email Sent', 'Please check your email for password reset instructions.');
    } catch (err) {
      setError('Failed to send reset email');
      showError('Reset Failed', 'Unable to send reset email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    setError('');
  };

  return (
    <div className="login-page">
      <div className="login-page__left">
        <div className="login-page__brand">
          <Grid size={32} />
          <h1>LocalEdge ERP</h1>
        </div>
        
        <div className="login-page__hero">
          <h2>Singapore First ERP</h2>
          <div className="login-page__wave">～～～～～～～～～～～～～</div>
          <h3>Local Compliance, Global Standards</h3>
          
          <p>
            A powerful, modern, and localized ERP platform tailored for 
            Singapore businesses. Automate Payroll, CPF, Contracts, 
            Attendance, and more - all in one place.
          </p>
        </div>
        
        <div className="login-page__features">
          <div className="login-page__feature">
            <div className="login-page__feature-icon">
              <div className="login-page__feature-circle">💰</div>
            </div>
            <div className="login-page__feature-content">
              <h4>CPF</h4>
              <p>Salary, Pay-slip, Tax Report</p>
            </div>
          </div>
          
          <div className="login-page__feature">
            <div className="login-page__feature-icon">
              <div className="login-page__feature-circle">👥</div>
            </div>
            <div className="login-page__feature-content">
              <h4>Employee</h4>
              <p>Salary, Pay-slip, Tax Report</p>
            </div>
          </div>
          
          <div className="login-page__feature">
            <div className="login-page__feature-icon">
              <div className="login-page__feature-circle">🏛️</div>
            </div>
            <div className="login-page__feature-content">
              <h4>Accounting</h4>
              <p>Salary, Pay-slip, Tax Report</p>
            </div>
          </div>
        </div>
        
        <div className="login-page__highlights">
          <h4>Features</h4>
          <div className="login-page__highlight-tags">
            <span className="login-page__tag">🌍 Localized</span>
            <span className="login-page__tag">🎨 Interface</span>
            <span className="login-page__tag">🔄 flows</span>
            <span className="login-page__tag">💡 Intuitive</span>
            <span className="login-page__tag">⚡ Easy automation, and comfortable UI</span>
            <span className="login-page__tag">🎯 Comfortable UI</span>
          </div>
        </div>
      </div>
      
      <div className="login-page__right">
        <div className="login-page__form-container">
          <div className="login-page__form-header">
            <Grid size={24} />
            <h2>LocalEdge ERP</h2>
          </div>
          
          {!showResetPassword ? (
            <form className="login-page__form" onSubmit={handleSubmit}>
              <h3>Log In</h3>
              <p className="login-page__form-subtitle">Enter you details for log in</p>
              
              {error && <div className="login-page__error">{error}</div>}
              
              <div className="login-page__field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={credentials.email}
                  onChange={handleInputChange}
                  placeholder="Enter"
                  required
                />
              </div>
              
              <div className="login-page__field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={credentials.password}
                  onChange={handleInputChange}
                  placeholder="Enter"
                  required
                />
              </div>
              
              <button 
                type="submit" 
                className="login-page__submit"
                disabled={isLoading}
              >
                {isLoading ? 'Logging in...' : 'Log In'}
              </button>
              
              <button
                type="button"
                className="login-page__reset"
                onClick={() => setShowResetPassword(true)}
              >
                Reset Password
              </button>
              
              <div className="login-page__divider">
                Don't have an account?
              </div>
              
              <button type="button" className="login-page__superuser">
                Log In as Superuser
              </button>
            </form>
          ) : (
            <form className="login-page__form" onSubmit={handleResetPassword}>
              <h3>Reset Password</h3>
              <p className="login-page__form-subtitle">Enter your email to reset password</p>
              
              {error && <div className="login-page__error">{error}</div>}
              
              <div className="login-page__field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={credentials.email}
                  onChange={handleInputChange}
                  placeholder="Enter"
                  required
                />
              </div>
              
              <button 
                type="submit" 
                className="login-page__submit"
                disabled={isLoading}
              >
                {isLoading ? 'Sending...' : 'Send Reset Email'}
              </button>
              
              <button
                type="button"
                className="login-page__reset"
                onClick={() => setShowResetPassword(false)}
              >
                Back to Login
              </button>
            </form>
          )}
          
          <div className="login-page__footer">
            <span>Manage Database | Powered by LocalEdge</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;