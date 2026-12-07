import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
  UserPlus,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { USER_ROLES } from '../services/mockData';
import { getRoleDashboardPath } from '../utils/formatters';

export default function Register() {
  const location = useLocation();
  const initialRole = location.state?.preferredRole || 'Food Donor';

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    address: '',
    role: initialRole,
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 3) {
      next.fullName = 'Full name must be at least 3 characters.';
    }
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.phone.trim()) {
      next.phone = 'Phone number is required.';
    } else if (!/^[+\d\s()-]{8,18}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid phone number.';
    }
    if (!form.password) {
      next.password = 'Password is required.';
    } else if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (!form.confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (form.password !== form.confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!form.address.trim() || form.address.trim().length < 6) {
      next.address = 'Please enter your complete pickup/delivery address.';
    }
    if (!form.role) {
      next.role = 'Please select a user role.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMsg('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const createdUser = await register(form);
      setSuccessMsg(
        `Registration successful! Redirecting to ${createdUser.role} Dashboard...`
      );
      setTimeout(() => {
        navigate(getRoleDashboardPath(createdUser.role), { replace: true });
      }, 450);
    } catch (err) {
      setServerError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="auth-page">
        <div className="auth-card auth-card-wide">
          <div className="auth-header">
            <h1>Join FoodBridge</h1>
            <p>
              Register as a Food Donor, NGO, Volunteer, or Admin to reduce food
              waste
            </p>
          </div>

          {serverError && (
            <div className="alert alert-danger" role="alert">
              {serverError}
            </div>
          )}
          {successMsg && (
            <div className="alert alert-success" role="status">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-name">
                  Full Name / Organization <span className="required-star">*</span>
                </label>
                <div className="input-with-icon">
                  <User size={17} className="input-icon-left" />
                  <input
                    id="reg-name"
                    type="text"
                    className={`form-control has-left-icon ${
                      errors.fullName ? 'is-invalid' : ''
                    }`}
                    placeholder="e.g., GreenLeaf Bistro"
                    value={form.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                  />
                </div>
                {errors.fullName && (
                  <span className="form-error">{errors.fullName}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-role">
                  User Role <span className="required-star">*</span>
                </label>
                <select
                  id="reg-role"
                  className={`form-control ${errors.role ? 'is-invalid' : ''}`}
                  value={form.role}
                  onChange={(e) => handleChange('role', e.target.value)}
                >
                  {USER_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
                {errors.role && (
                  <span className="form-error">{errors.role}</span>
                )}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">
                  Email Address <span className="required-star">*</span>
                </label>
                <div className="input-with-icon">
                  <Mail size={17} className="input-icon-left" />
                  <input
                    id="reg-email"
                    type="email"
                    className={`form-control has-left-icon ${
                      errors.email ? 'is-invalid' : ''
                    }`}
                    placeholder="contact@example.org"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                  />
                </div>
                {errors.email && (
                  <span className="form-error">{errors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-phone">
                  Phone Number <span className="required-star">*</span>
                </label>
                <div className="input-with-icon">
                  <Phone size={17} className="input-icon-left" />
                  <input
                    id="reg-phone"
                    type="tel"
                    className={`form-control has-left-icon ${
                      errors.phone ? 'is-invalid' : ''
                    }`}
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                  />
                </div>
                {errors.phone && (
                  <span className="form-error">{errors.phone}</span>
                )}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">
                  Password <span className="required-star">*</span>
                </label>
                <div className="input-with-icon">
                  <Lock size={17} className="input-icon-left" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control has-left-icon ${
                      errors.password ? 'is-invalid' : ''
                    }`}
                    placeholder="Minimum 6 characters"
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                  />
                  <button
                    type="button"
                    className="input-action-right"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.password && (
                  <span className="form-error">{errors.password}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-confirm">
                  Confirm Password <span className="required-star">*</span>
                </label>
                <div className="input-with-icon">
                  <Lock size={17} className="input-icon-left" />
                  <input
                    id="reg-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    className={`form-control has-left-icon ${
                      errors.confirmPassword ? 'is-invalid' : ''
                    }`}
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={(e) =>
                      handleChange('confirmPassword', e.target.value)
                    }
                  />
                  <button
                    type="button"
                    className="input-action-right"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={
                      showConfirm
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                  >
                    {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <span className="form-error">{errors.confirmPassword}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-address">
                Address <span className="required-star">*</span>
              </label>
              <div className="input-with-icon">
                <MapPin size={17} className="input-icon-left" />
                <input
                  id="reg-address"
                  type="text"
                  className={`form-control has-left-icon ${
                    errors.address ? 'is-invalid' : ''
                  }`}
                  placeholder="Street, Area, City, PIN Code"
                  value={form.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                />
              </div>
              {errors.address && (
                <span className="form-error">{errors.address}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block btn-lg"
              disabled={submitting}
            >
              <UserPlus size={18} />
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p
            style={{
              textAlign: 'center',
              marginTop: '1.25rem',
              fontSize: '0.9rem',
              color: 'var(--color-text-secondary)',
            }}
          >
            Already have an account?{' '}
            <Link
              to="/login"
              style={{ color: 'var(--color-primary)', fontWeight: 600 }}
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
