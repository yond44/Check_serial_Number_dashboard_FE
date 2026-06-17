import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import React from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  superadmin: string;
  company_code: string;
  new_user: string;
}

interface AuthContextType {
  token: string | null;
  user: User | null;
  login: (token: string) => void;
  logout: () => void;
  updateToken: (token: string) => void;
  loading: boolean;
  isNewUser: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  // Decode and validate token
  const decodeToken = useCallback((token: string): User | null => {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        throw new Error('Invalid token format');
      }

      const payload = JSON.parse(atob(parts[1]));
      
      // Check if token is expired
      if (payload.exp && payload.exp * 1000 < Date.now()) {
        throw new Error('Token expired');
      }

      return payload;
    } catch (error) {
      console.error('Token decode error:', error);
      return null;
    }
  }, []);

  // Initialize user from token
  useEffect(() => {
    const initializeAuth = () => {
      if (token) {
        const decoded = decodeToken(token);
        if (decoded) {
          setUser(decoded);
        } else {
          // Invalid token, clear it
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, [token, decodeToken]);

  // Handle new user redirect
  useEffect(() => {
    if (!loading && user && user.new_user === '1') {
      const allowedPaths = ['/dashboard/change-password', '/logout'];
      const isAllowedPath = allowedPaths.some(path => location.pathname.includes(path));
      
      if (!isAllowedPath) {
        navigate('/dashboard/change-password', { replace: true });
      }
    }
  }, [user, location.pathname, navigate, loading]);

  const login = useCallback((newToken: string) => {
    const decoded = decodeToken(newToken);
    
    if (decoded) {
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(decoded);
      
      // Navigate based on user status
      if (decoded.new_user === '1') {
        navigate('/dashboard/change-password', { replace: true });
      } else {
        const from = location.state?.from?.pathname || '/dashboard';
        navigate(from, { replace: true });
      }
    } else {
      console.error('Invalid token received during login');
    }
  }, [decodeToken, navigate, location]);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    navigate('/login', { replace: true });
  }, [navigate]);

  // Update token (useful after password change)
  const updateToken = useCallback((newToken: string) => {
    const decoded = decodeToken(newToken);
    
    if (decoded) {
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(decoded);
      
      // If user is no longer new, redirect to dashboard
      if (decoded.new_user === '0' && location.pathname === '/dashboard/change-password') {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [decodeToken, navigate, location]);

  // Check token validity periodically
  useEffect(() => {
    if (!token) return;

    const checkTokenValidity = () => {
      const decoded = decodeToken(token);
      if (!decoded) {
        logout();
      }
    };

    // Check every 5 minutes
    const interval = setInterval(checkTokenValidity, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [token, decodeToken, logout]);

  const value: AuthContextType = {
    token,
    user,
    login,
    logout,
    updateToken,
    loading,
    isNewUser: user?.new_user === '1'
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Hook to check if user is authenticated
export const useIsAuthenticated = () => {
  const { user, loading } = useAuth();
  return { isAuthenticated: !!user, loading };
};

// Hook to check if user is super admin
export const useIsSuperAdmin = () => {
  const { user } = useAuth();
  return user?.superadmin === '1';
};

// Hook to require authentication
export const useRequireAuth = (redirectTo = '/login') => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      navigate(redirectTo, { 
        replace: true, 
        state: { from: location } 
      });
    }
  }, [user, loading, navigate, redirectTo, location]);

  return { user, loading };
};

// Hook to require new user to change password
export const useRequirePasswordChange = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user && user.new_user === '1') {
      navigate('/dashboard/change-password', { replace: true });
    }
  }, [user, loading, navigate]);
};