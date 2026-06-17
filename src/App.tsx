import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './auth/authcontext';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import Tracker from './pages/Tracker';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import React from 'react';

function App() {
  const { user } = useAuth();
  
  return (
    <Routes>
      {/* Auth routes - only accessible when NOT logged in */}
      <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" />} />
      <Route path="/forgot-password" element={!user ? <ForgotPasswordPage /> : <Navigate to="/dashboard" />} />
      <Route path="/reset-password/:token" element={!user ? <ResetPasswordPage /> : <Navigate to="/dashboard" />} />
      
      {/* Protected routes - only accessible when logged in */}
      <Route path="/dashboard/*" element={user ? <Dashboard /> : <Navigate to="/login" />}>
        <Route path="tracker" element={<Tracker />} />
      </Route>
      
      {/* Default redirects */}
      <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
    </Routes>
  );
}

export default App;