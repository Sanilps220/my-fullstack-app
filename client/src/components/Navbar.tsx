import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

 const Navbar: React.FC = () => {
  const { user, isAdmin, logout } = useAuth();

  return (
    <nav className="app-navbar">
      <Link className="app-navbar-brand" to="/tasks">TaskFlow</Link>
      <div className="app-navbar-links">
        <Link to="/tasks">Tasks</Link>
        {isAdmin && <Link to="/users">Manage Users</Link>}
      </div>
      {user && (
        <div className="app-navbar-user">
          <span>{user.name} ({user.role})</span>
          <button className="app-navbar-logout" type="button" onClick={logout}>Logout</button>
        </div>
      )}
    </nav>
  );
};
export default Navbar;