import React, { useState } from 'react';
import { Grid } from 'lucide-react';
import { authService, LoginCredentials } from '../../../services/authService';
import { useToast } from '../../../contexts/ToastContext';
import './LoginPage.scss';
import cpficon from '../../assets/Login/Cpficon.svg';
import logo from '../../assets/company/logo.jpeg'
import employeeicon from '../../assets/Login/Employeeicon.svg';
import accountingicon from '../../assets/Login/Accontingicon.svg';
import businessLogo from '../../assets/company/businessLogo.jpeg'
import briefcaseicon from '../../assets/Login/Briefcase.svg'
import calculatoricon from '../../assets/Login/Calculator.svg'
import handshakeicon from '../../assets/Login/Handshake.svg'
import inventoryicon from '../../assets/Login/warehouse-inventory.svg'

interface ModuleFeature {
  icon: string;
  title: string;
  description: string;
}

// const moduleFeatures: ModuleFeature[] = [
//   {
//     icon: cpficon,
//     title: 'CPF',
//     description: 'Central Provident Fund Management'
//   },
//   {
//     icon: employeeicon,
//     title: 'Employee',
//     description: 'HR Management & Payroll Processing'
//   },
//   {
//     icon: accountingicon,
//     title: 'Finance & Accounting',
//     description: 'Financial Records & Tax Reporting'
//   },
//   {
//     icon: cpficon,
//     title: 'Inventory Management',
//     description: 'Inventory Management & Tracking'
//   }
// ];



const moduleFeatures: ModuleFeature[] = [
  {
    icon: handshakeicon,
    title: 'Customer Relationship Management',
    description: ''
  },
  {
    icon: briefcaseicon,
    title: 'Human Resource Management',
    description: ''
  },
  {
    icon: calculatoricon,
    title: 'Finance & Accounting',
    description: ''
  },
  {
    icon: inventoryicon,
    title: 'Inventory Management',
    description: ''
  }
];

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
  const { showSuccess, showError } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await authService.login(credentials);
      showSuccess('Login Successful', 'Welcome to KIPTRACK!');
      onLogin();
    } catch (err) {
      setError('Invalid email or password');
      showError('Login Failed', 'Please check your credentials and try again.');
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
      {/* Business Logo in top right corner */}
      <div className="login-page__business-logo">
        <img src={businessLogo} alt="Business Logo" />
      </div>
      
      <div className="login-page__left">                
        <div className="login-page__hero">
          <h2>KIPTRACK – The Smart Business Platform for SMEs</h2>
          <div className="login-page__wave">～～～～～～～～～～～～～</div>
          <h3>Built on ERP. Powered by Automation. Enabled by AI.</h3>

          <p>
            KIPTRACK is a next-generation business platform built on the proven foundation of Enterprise Resource Planning (ERP), enhanced with Agentic Automation and AI-driven intelligence to help SMEs streamline operations, eliminate manual workloads, and unlock business growth.
          </p>
        </div>

        <div className="login-page__features">
          {moduleFeatures.map((feature, index) => (
            <div className="login-page__feature" key={index}>
              <div className="login-page__feature-icon">
                <div className="login-page__feature-circle">
                  <img src={feature.icon} alt={feature.title} />
                </div>
              </div>
              <div className="login-page__feature-content">
                <h3>{feature.title}</h3> 
                <p>{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="login-page__right">
        <div className="login-page__form-container">
          <div className="login-page__form-header">
            <img src={logo} style={{ width: '100px', height: '80px' }} alt="KIPTRACK" />
            <h2>KIPTRACK AI</h2>
          </div>

          <form className="login-page__form" onSubmit={handleSubmit}>
            {/* <h3>Log In</h3> */}
            {/* <p className="login-page__form-subtitle">Enter your details to log in</p> */}

            {error && <div className="login-page__error">{error}</div>}

            <div className="login-page__field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="text"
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
          </form>

          <div className="login-page__footer">
            {/* <span>Manage Database | Powered by KIPTRACK</span> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;