import { NavLink } from 'react-router-dom';
import './MobileNav.css';

export default function MobileNav() {
  return (
    <nav className="mobile-nav" id="mobile-bottom-nav">
      <NavLink to="/explore" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`} id="mobile-nav-explore">
        <span className="icon">search</span>
        <span className="mobile-nav-label">Explore</span>
      </NavLink>
      <NavLink to="/my-tickets" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`} id="mobile-nav-tickets">
        <span className="icon">confirmation_number</span>
        <span className="mobile-nav-label">My Tickets</span>
      </NavLink>
      <NavLink to="/explore" className="mobile-nav-item" id="mobile-nav-saved">
        <span className="icon">bookmark</span>
        <span className="mobile-nav-label">Saved</span>
      </NavLink>
      <NavLink to="/login" className="mobile-nav-item" id="mobile-nav-profile">
        <span className="icon">person</span>
        <span className="mobile-nav-label">Profile</span>
      </NavLink>
    </nav>
  );
}
