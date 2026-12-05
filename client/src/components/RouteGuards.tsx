import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../../../shared/types';

// 1. Only accessible when NOT logged in (Login, Register)
export const PublicRoute: React.FC = () => {
  const { user } = useAuth();
  return user ? <Navigate to="/tasks" replace /> : <Outlet />;
};

// 2. Only accessible when logged in (optionally restricted by role)
interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/tasks" replace />;
  }

  return <Outlet />;
};