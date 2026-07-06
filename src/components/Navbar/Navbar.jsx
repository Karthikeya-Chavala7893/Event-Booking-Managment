import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = ({ user = null }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { logout } = useAuth();

  const studentLinks = [
    { to: '/explore', label: 'Explore', icon: 'search' },
    { to: '/my-tickets', label: 'My Tickets', icon: 'confirmation_number' },
  ];

  const facultyLinks = [
    { to: '/faculty', label: 'Dashboard', icon: 'dashboard' },
  ];

  const links = user?.role === 'faculty' ? facultyLinks : studentLinks;

  const isActive = (path) => location.pathname === path;

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <header className="navbar" role="banner">
      <div className="container navbar__inner">
        {/* Brand */}
        <Link
          className="navbar__brand"
          to={user?.role === 'faculty' ? '/faculty' : '/explore'}
          aria-label="CampusEvents home"
        >
          <span className="navbar__brand-icon" aria-hidden="true">🎓</span>
          <span className="navbar__brand-text">CampusEvents</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="navbar__links" aria-label="Main navigation">
          {links.map(link => (
            <Link
              key={link.to}
              className={`navbar__link ${isActive(link.to) ? 'active' : ''}`}
              to={link.to}
              aria-current={isActive(link.to) ? 'page' : undefined}
            >
              <span className="material-symbols-outlined navbar__link-icon" aria-hidden="true">
                {link.icon}
              </span>
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right area */}
        <div className="navbar__right">
          {user ? (
            <>
              <div className="navbar__avatar" aria-label={`Logged in as ${user.name}`}>
                <span>{user.avatar || getInitials(user.name)}</span>
              </div>
              <div className="navbar__user-info">
                <span className="navbar__user-name">{user.name}</span>
                <span className="navbar__user-role">{user.role}</span>
              </div>
              <button className="btn btn-outline btn-sm navbar__logout" onClick={logout}>
                Sign Out
              </button>
            </>
          ) : (
            <Link className="btn btn-primary btn-sm" to="/login">
              Sign In
            </Link>
          )}

          {/* Mobile hamburger */}
          <button
            className="navbar__hamburger"
            onClick={() => setMobileOpen(v => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation"
          >
            <span className="material-symbols-outlined">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="navbar__mobile-menu animate-fade-in" role="navigation">
          {links.map(link => (
            <Link
              key={link.to}
              className={`navbar__mobile-link ${isActive(link.to) ? 'active' : ''}`}
              to={link.to}
              onClick={() => setMobileOpen(false)}
            >
              <span className="material-symbols-outlined" aria-hidden="true">{link.icon}</span>
              {link.label}
            </Link>
          ))}
          <hr className="divider" />
          <button className="navbar__mobile-link" onClick={() => { setMobileOpen(false); logout(); }}>
            <span className="material-symbols-outlined" aria-hidden="true">logout</span>
            Sign Out
          </button>
        </div>
      )}
    </header>
  );
};

export default Navbar;
