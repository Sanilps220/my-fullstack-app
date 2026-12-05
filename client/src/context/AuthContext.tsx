import React, { createContext, useContext, useState } from 'react';
import {
  IUser,
  AuthResponse,
  LoginPayload,
  RegisterPayload,
} from '../../../shared/types';
import api  from '../utils/axios';
import { usePost } from '../hooks/usePost';

interface AuthContextType {
  user: IUser | null;
  token: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('token')
  );
  const { loading , data,execute} = usePost()

  const [user, setUser] = useState<IUser | null>(() => {
    const savedUser = localStorage.getItem('user');
    try {
      return savedUser ? (JSON.parse(savedUser) as IUser) : null;
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  });

  const saveAuthData = (data: AuthResponse) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  const login = async (payload: LoginPayload): Promise<void> => {
    const result = await execute('/auth/login', payload);
    saveAuthData(result as AuthResponse);
  };

  const register = async (payload: RegisterPayload): Promise<void> => {  
      const  data = await execute('/auth/register', payload);
      saveAuthData(data as AuthResponse);    
  };

  const logout = (): void => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    register,
    logout,
    isAuthenticated: Boolean(user && token),
    isAdmin: user?.role === 'admin',
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};