import { useState } from 'react';
import { Save, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { formatDate, getInitials } from '../../utils/formatters';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 3) {
      next.fullName = 'Name must be at least 3 characters.';
    }
    if (!form.phone.trim()) {
      next.phone = 'Phone number is required.';
    }
    if (!form.address.trim()) {
      next.address = 'Address is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await updateProfile({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="My Profile">
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile Settings</h1>
          <p className="page-subtitle">
            Keep your contact and pickup/delivery details up to date.
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '1.5rem',
            }}
          >
            <div
              className="user-avatar"
              style={{ width: 64, height: 64, fontSize: '1.35rem' }}
            >
              {getInitials(user?.fullName)}
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', marginBottom: 4 }}>
                {user?.fullName}
              </h2>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="status-badge status-approved">
                  <ShieldCheck size={13} /> {user?.role}
                </span>
                <StatusBadge status={user?.status || 'Active'} />
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem',
              fontSize: '0.92rem',
              color: 'var(--color-text-secondary)',
              borderTop: '1px solid var(--color-border)',
              paddingTop: '1rem',
            }}
          >
            <div>
              <strong>Email:</strong> {user?.email}
            </div>
            <div>
              <strong>Phone:</strong> {user?.phone}
            </div>
            <div>
              <strong>Address:</strong> {user?.address}
            </div>
            <div>
              <strong>Member Since:</strong> {formatDate(user?.joinedAt)}
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>
            Edit Account Information
          </h3>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-name">
                Full Name / Organization <span className="required-star">*</span>
              </label>
              <input
                id="prof-name"
                type="text"
                className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                value={form.fullName}
                onChange={(e) => {
                  setForm((p) => ({ ...p, fullName: e.target.value }));
                  setErrors((p) => ({ ...p, fullName: '' }));
                }}
              />
              {errors.fullName && (
                <span className="form-error">{errors.fullName}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-email">
                Email Address (Read-only)
              </label>
              <input
                id="prof-email"
                type="email"
                className="form-control"
                value={user?.email || ''}
                disabled
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-phone">
                Phone Number <span className="required-star">*</span>
              </label>
              <input
                id="prof-phone"
                type="tel"
                className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                value={form.phone}
                onChange={(e) => {
                  setForm((p) => ({ ...p, phone: e.target.value }));
                  setErrors((p) => ({ ...p, phone: '' }));
                }}
              />
              {errors.phone && (
                <span className="form-error">{errors.phone}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-address">
                Address <span className="required-star">*</span>
              </label>
              <textarea
                id="prof-address"
                className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                value={form.address}
                onChange={(e) => {
                  setForm((p) => ({ ...p, address: e.target.value }));
                  setErrors((p) => ({ ...p, address: '' }));
                }}
              />
              {errors.address && (
                <span className="form-error">{errors.address}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              <Save size={17} />
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
