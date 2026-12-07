import { Link } from 'react-router-dom';
import { Leaf, Mail, MapPin, Phone } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link
              to="/"
              className="brand-logo"
              style={{ color: '#ffffff', marginBottom: '0.85rem' }}
            >
              <span className="brand-logo-mark">
                <Leaf size={20} />
              </span>
              <span>FoodBridge</span>
            </Link>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.7, color: '#bbf7d0' }}>
              Bridging surplus food from generous donors to verified NGOs and
              dedicated volunteers so nutritious meals reach communities instead
              of landfills.
            </p>
          </div>

          <div>
            <h4 className="footer-title">Quick Links</h4>
            <ul className="footer-links">
              <li>
                <a href="#home">Home</a>
              </li>
              <li>
                <a href="#about">About FoodBridge</a>
              </li>
              <li>
                <a href="#how-it-works">How It Works</a>
              </li>
              <li>
                <a href="#available-food">Available Food</a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Get Involved</h4>
            <ul className="footer-links">
              <li>
                <Link to="/register">Register as Donor</Link>
              </li>
              <li>
                <Link to="/register">Partner as NGO</Link>
              </li>
              <li>
                <Link to="/register">Join as Volunteer</Link>
              </li>
              <li>
                <Link to="/login">Member Sign In</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Contact Us</h4>
            <ul className="footer-links">
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={16} /> support@foodbridge.org
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Phone size={16} /> +91 80 4123 9800
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <MapPin size={16} style={{ flexShrink: 0, marginTop: 3 }} />
                <span>Residency Road, Bengaluru 560025</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {CURRENT_YEAR} FoodBridge – Food Waste Management
            System. All rights reserved.
          </span>
          <span>Built with React.js for Zero Food Waste.</span>
        </div>
      </div>
    </footer>
  );
}
