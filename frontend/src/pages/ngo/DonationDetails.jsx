import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarClock,
  MapPin,
  Package,
  Phone,
  Send,
  UserCheck,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, FoodSafetyBanner } from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime, isDeadlineExpired } from '../../utils/formatters';

export default function DonationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { donations, requestDonation } = useAuth();
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const donation = donations.find((d) => d.id === id);

  if (!donation) {
    return (
      <DashboardLayout title="Donation Details">
        <EmptyState
          icon={Package}
          title="Donation Not Found"
          description="This food donation may have been removed or is no longer listed."
          action={
            <Link to="/ngo/available-food" className="btn btn-primary">
              Back to Available Food
            </Link>
          }
        />
      </DashboardLayout>
    );
  }

  const expired = isDeadlineExpired(donation.collectionDeadline);
  const canRequest = donation.status === 'Available' && !expired;

  const handleRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await requestDonation(donation, note);
      navigate('/ngo/my-requests');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Donation Details">
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/ngo/available-food" className="btn btn-outline btn-sm">
          <ArrowLeft size={16} /> Back to Available Food
        </Link>
      </div>

      <FoodSafetyBanner />

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          className="grid-2"
          style={{ gap: 0, alignItems: 'stretch' }}
        >
          <div style={{ backgroundColor: 'var(--color-surface-muted)' }}>
            <img
              src={donation.image}
              alt={donation.foodName}
              style={{
                width: '100%',
                height: '100%',
                minHeight: 340,
                maxHeight: 480,
                objectFit: 'cover',
              }}
            />
          </div>

          <div style={{ padding: '1.75rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                marginBottom: '0.75rem',
              }}
            >
              <span className="section-eyebrow" style={{ marginBottom: 0 }}>
                {donation.category}
              </span>
              <StatusBadge status={expired ? 'Expired' : donation.status} />
            </div>

            <h1 style={{ fontSize: '1.65rem', marginBottom: '0.75rem' }}>
              {donation.foodName}
            </h1>
            <p
              style={{
                color: 'var(--color-text-secondary)',
                marginBottom: '1.25rem',
                lineHeight: 1.7,
              }}
            >
              {donation.description}
            </p>

            <div
              style={{
                display: 'grid',
                gap: '0.75rem',
                padding: '1rem',
                borderRadius: 12,
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                marginBottom: '1.25rem',
                fontSize: '0.92rem',
              }}
            >
              <div className="donation-meta-item">
                <Package size={17} color="#166534" />
                <span>
                  <strong>Quantity:</strong> {donation.quantity}{' '}
                  {donation.unit}
                </span>
              </div>
              <div className="donation-meta-item">
                <UserCheck size={17} color="#166534" />
                <span>
                  <strong>Donor:</strong> {donation.donorName}
                </span>
              </div>
              <div className="donation-meta-item">
                <Phone size={17} color="#166534" />
                <span>
                  <strong>Donor Contact:</strong> {donation.contactNumber}
                </span>
              </div>
              <div className="donation-meta-item">
                <MapPin size={17} color="#166534" />
                <span>
                  <strong>Pickup Location:</strong> {donation.pickupAddress}
                </span>
              </div>
              <div className="donation-meta-item">
                <CalendarClock size={17} color="#4b5563" />
                <span>
                  <strong>Preparation Time:</strong>{' '}
                  {formatDateTime(donation.preparedAt)}
                </span>
              </div>
              <div className="donation-meta-item">
                <CalendarClock
                  size={17}
                  color={expired ? '#dc2626' : '#ea580c'}
                />
                <span style={{ color: expired ? '#dc2626' : undefined }}>
                  <strong>Collection Deadline:</strong>{' '}
                  {formatDateTime(donation.collectionDeadline)}
                </span>
              </div>
            </div>

            {canRequest ? (
              <form onSubmit={handleRequest}>
                <div className="form-group">
                  <label className="form-label" htmlFor="detail-note">
                    Request Note for Donor (Optional)
                  </label>
                  <input
                    id="detail-note"
                    type="text"
                    className="form-control"
                    placeholder="e.g., Collecting for 80 shelter residents"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary btn-lg btn-block"
                  disabled={submitting}
                >
                  <Send size={18} />
                  {submitting ? 'Submitting Request...' : 'Request Donation'}
                </button>
              </form>
            ) : (
              <div className="alert alert-info" style={{ marginBottom: 0 }}>
                This donation is currently <strong>{expired ? 'Expired' : donation.status}</strong> and cannot be requested.
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
