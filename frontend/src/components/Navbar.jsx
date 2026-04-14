import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ShieldIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="rgba(245,158,11,0.2)" stroke="#f59e0b" />
    <path d="M9 12l2 2 4-4" stroke="#f59e0b" strokeLinecap="round" />
  </svg>
);

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <nav className="glass sticky top-0 z-50 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <ShieldIcon />
          <div>
            <span className="font-display text-xl font-bold text-white">Matri</span>
            <span className="font-display text-xl font-bold gradient-text">Shield</span>
            <div className="text-xs text-slate-500 font-body -mt-1">AI Profile Detector</div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {[
            { path: '/', label: 'Home' },
            { path: '/analyze', label: 'Analyze Profile' },
            { path: '/dashboard', label: 'Dashboard' },
          ].map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              className={`text-sm font-medium transition-colors duration-200 pb-1 ${
                isActive(path)
                  ? 'text-amber-400 nav-active'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Auth */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm font-medium text-slate-200">{user.username}</div>
                <div className="text-xs text-slate-500">{user.email}</div>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
                {user.username?.[0]?.toUpperCase()}
              </div>
              <button onClick={handleLogout} className="text-xs text-slate-500 hover:text-red-400 transition-colors ml-1">
                Logout
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn-primary text-sm py-2 px-5">
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden text-slate-400 hover:text-white"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            {menuOpen
              ? <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" />
              : <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
            }
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-800 px-4 py-4 flex flex-col gap-4 animate-fade-in">
          {[
            { path: '/', label: 'Home' },
            { path: '/analyze', label: 'Analyze Profile' },
            { path: '/dashboard', label: 'Dashboard' },
          ].map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              onClick={() => setMenuOpen(false)}
              className={`text-sm font-medium ${isActive(path) ? 'text-amber-400' : 'text-slate-400'}`}
            >
              {label}
            </Link>
          ))}
          {user ? (
            <button onClick={handleLogout} className="text-sm text-red-400 text-left">Logout ({user.username})</button>
          ) : (
            <Link to="/auth" onClick={() => setMenuOpen(false)} className="btn-primary text-sm py-2 text-center">Sign In</Link>
          )}
        </div>
      )}
    </nav>
  );
}
