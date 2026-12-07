import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { getRoleDashboardPath } from '../utils/formatters';

const DEMO_ACCOUNTS = [
  { label: 'Donor', email: 'donor@foodbridge.org', password: 'Password@123' },
  { label: 'NGO', email: 'ngo@foodbridge.org', password: 'Password@123' },
  {
    label: 'Volunteer',
    email: 'volunteer@foodbridge.org',
    password: 'Password@123',
  },
  { label: 'Admin', email: 'admin@foodbridge.org', password: 'Password@123' },
];

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const nextErrors = {};
    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!form.password) {
      nextErrors.password = 'Password is required.';
    } else if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMsg('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const loggedUser = await login(form);
      setSuccessMsg(`Signed in as ${loggedUser.role}. Redirecting...`);
      setTimeout(() => {
        navigate(getRoleDashboardPath(loggedUser.role), { replace: true });
      }, 350);
    } catch (err) {
      setServerError(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (account) => {
    setForm({ email: account.email, password: account.password });
    setErrors({});
    setServerError('');
  };

  return (
    <div>
      <Navbar />
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Welcome Back</h1>
            <p>Sign in to your FoodBridge account to continue</p>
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
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Email Address <span className="required-star">*</span>
              </label>
              <div className="input-with-icon">
                <Mail size={17} className="input-icon-left" />
                <input
                  id="login-email"
                  type="email"
                  className={`form-control has-left-icon ${
                    errors.email ? 'is-invalid' : ''
                  }`}
                  placeholder="you@organization.org"
                  value={form.email}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, email: e.target.value }));
                    setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                />
              </div>
              {errors.email && (
                <span className="form-error">{errors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password <span className="required-star">*</span>
              </label>
              <div className="input-with-icon">
                <Lock size={17} className="input-icon-left" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control has-left-icon ${
                    errors.password ? 'is-invalid' : ''
                  }`}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, password: e.target.value }));
                    setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                />
                <button
                  type="button"
                  className="input-action-right"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <span className="form-error">{errors.password}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block btn-lg"
              disabled={submitting}
            >
              <LogIn size={18} />
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="demo-credentials-box">
            <strong>Quick Demo Access (Click to Autofill):</strong>
            <div className="demo-pill-row">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.label}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => fillDemoAccount(acc)}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          <p
            style={{
              textAlign: 'center',
              marginTop: '1.25rem',
              fontSize: '0.9rem',
              color: 'var(--color-text-secondary)',
            }}
          >
            New to FoodBridge?{' '}
            <Link
              to="/register"
              style={{ color: 'var(--color-primary)', fontWeight: 600 }}
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
