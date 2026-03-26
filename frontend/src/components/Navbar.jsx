import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ user, isAdmin, onLogout }) => {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
         Student Performance System
      </div>
      <div className="navbar-links">
        <Link to="/">Home</Link>
        {user ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/predict">Predict</Link>
            <Link to="/history">History</Link>
            <Link to="/profile">Profile</Link>
            {isAdmin && <Link to="/admin">Admin</Link>}
            <button className="btn-logout" onClick={onLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;