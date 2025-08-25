import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  // Hide navbar on auth pages for true fullscreen
  if (pathname === '/login' || pathname === '/register') return null;

  return (
    <nav style={{ display: 'flex', gap: 12, padding: 16, borderBottom: '1px solid #223', background: 'rgba(0,0,0,.2)' }}>
      <Link to="/">Home</Link>
      {user?.role === 'user' && <Link to="/stores">Stores</Link>}
      {user?.role === 'store_owner' && <Link to="/owner">Owner</Link>}
      {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
      <div style={{ marginLeft: 'auto' }}>
        {user ? (
          <>
            <span style={{ marginRight: 10 }}>{user.email} ({user.role})</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            {' · '}
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
