import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Leaf, Menu, X, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleDashboardPath } from '../utils/formatters';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionNav = (sectionId) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <span className="brand-logo-mark">
            <Leaf size={20} />
          </span>
          <span>FoodBridge</span>
        </Link>

        <ul className="navbar-links">
          <li>
            <button
              type="button"
              className="navbar-link btn-ghost"
              style={{ border: 'none', padding: '0.35rem 0.5rem' }}
              onClick={() => handleSectionNav('home')}
            >
              Home
            </button>
          </li>
          <li>
            <button
              type="button"
              className="navbar-link btn-ghost"
              style={{ border: 'none', padding: '0.35rem 0.5rem' }}
              onClick={() => handleSectionNav('about')}
            >
              About
            </button>
          </li>
          <li>
            <button
              type="button"
              className="navbar-link btn-ghost"
              style={{ border: 'none', padding: '0.35rem 0.5rem' }}
              onClick={() => handleSectionNav('how-it-works')}
            >
              How It Works
            </button>
          </li>
          <li>
            <button
              type="button"
              className="navbar-link btn-ghost"
              style={{ border: 'none', padding: '0.35rem 0.5rem' }}
              onClick={() => handleSectionNav('available-food')}
            >
              Available Food
            </button>
          </li>
        </ul>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <Link
              to={getRoleDashboardPath(user.role)}
              className="btn btn-primary"
            >
              <LayoutDashboard size={17} />
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`mobile-nav-drawer ${mobileOpen ? 'open' : ''}`}>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ justifyContent: 'flex-start' }}
          onClick={() => handleSectionNav('home')}
        >
          Home
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ justifyContent: 'flex-start' }}
          onClick={() => handleSectionNav('about')}
        >
          About
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ justifyContent: 'flex-start' }}
          onClick={() => handleSectionNav('how-it-works')}
        >
          How It Works
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ justifyContent: 'flex-start' }}
          onClick={() => handleSectionNav('available-food')}
        >
          Available Food
        </button>
        <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.5rem' }}>
          {isAuthenticated ? (
            <Link
              to={getRoleDashboardPath(user.role)}
              className="btn btn-primary btn-block"
              onClick={() => setMobileOpen(false)}
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="btn btn-outline"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
