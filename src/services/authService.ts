export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

import { DB_NAME } from '../constants/config';
import axiosInstance from './axiosInstance';
class AuthService {
  private currentUser: User | null = null;
  private isAuthenticated = false;

  async login(credentials: LoginCredentials & { db?: string }): Promise<User> {
    // credentials: { email, password, db }
    // const db = credentials.db || 'myodoo17_6';
    const db = credentials.db || DB_NAME;
    const login = credentials.email;
    const password = credentials.password;
    try {
      const response = await axiosInstance.post('/web/session/authenticate', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          db,
          login,
          password
        }
      });
      if (response.data && response.data.result && response.data.result.uid) {
        // You may want to extract more user info from response.data.result
        this.currentUser = {
          id: String(response.data.result.uid),
          email: login,
          name: response.data.result.name || login,
          role: '',
          avatar: ''
        };
        this.isAuthenticated = true;
        localStorage.setItem('user', JSON.stringify(this.currentUser));
        return this.currentUser;
      }
      throw new Error('Login failed: Invalid credentials or server error');
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || error.message || 'Login failed');
    }
  }

  logout(): void {
    this.currentUser = null;
    this.isAuthenticated = false;
    localStorage.removeItem('user');
  }

  getCurrentUser(): User | null {
    if (!this.currentUser) {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        this.currentUser = JSON.parse(savedUser);
        this.isAuthenticated = true;
      }
    }
    return this.currentUser;
  }

  isLoggedIn(): boolean {
    return this.isAuthenticated || !!localStorage.getItem('user');
  }

  async resetPassword(email: string): Promise<void> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Password reset email sent to:', email);
  }
}

export const authService = new AuthService();