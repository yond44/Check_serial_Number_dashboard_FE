// api/auth.ts
import api from './axios';

export const login = (body: any) => api.post('/auth/login', body);
export const register = (body: any) => api.post('/auth/register', body);

export const forgotPassword = async (email: string) => {
  return api.post('/auth/forgot-password', { email });
};

export const resetPassword = async (token: string, newPassword: string) => {
  return api.post('/auth/reset-password', { token, newPassword });
};

export const verifyResetToken = async (token: string) => {
  return api.get(`/auth/verify-reset-token/${token}`);
};

export const changePassword = async (currentPassword: string, newPassword: string) => {
  return api.post('/auth/change-password', { currentPassword, newPassword });
};