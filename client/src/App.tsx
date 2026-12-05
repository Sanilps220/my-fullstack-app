import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PublicRoute, ProtectedRoute } from './components/RouteGuards';

// Pages
import LoginPage  from './pages/LoginPage';
import RegisterPage  from './pages/RegisterPage';
import  TasksPage  from './pages/TasksPage';
import  UsersPage  from './pages/UsersPage';
import  Navbar  from './components/Navbar';

const AppRoutes: React.FC = () => {
  const { pathname } = useLocation();
  const showNavbar = pathname !== '/login' && pathname !== '/register';

  return (
    <>
      {showNavbar && <Navbar />}
      <Routes>
        {/* Unauthenticated Routes (Guests Only) */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Authenticated Routes (Both 'user' and 'admin') */}
        <Route element={<ProtectedRoute allowedRoles={['admin', 'user','manager']} />}>
          <Route path="/tasks" element={<TasksPage />} />
        </Route>

        {/* Admin-Only Routes ('admin' role required) */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/users" element={<UsersPage />} />
        </Route>

        {/* Default / Catch-all Redirect */}
        <Route path="*" element={<Navigate to="/tasks" replace />} />
      </Routes>
    </>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;