import { CalendarClock, MapPin, Package, UserCheck } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDateTime, isDeadlineExpired } from '../utils/formatters';

export default function DonationCard({
  donation,
  actions,
  showDonor = true,
  showPrepTime = false,
}) {
  const expired =
    donation.status === 'Available' &&
    isDeadlineExpired(donation.collectionDeadline);

  return (
    <article className="card card-hover donation-card">
      <div className="donation-card-media">
        <img src={donation.image} alt={donation.foodName} loading="lazy" />
        <div className="donation-card-badge-wrap">
          <StatusBadge status={expired ? 'Expired' : donation.status} />
        </div>
        <span className="donation-card-category">{donation.category}</span>
      </div>

      <div className="donation-card-body">
        <h3 className="donation-card-title">{donation.foodName}</h3>
        <p className="donation-card-desc">{donation.description}</p>

        <div className="donation-meta-list">
          <div className="donation-meta-item">
            <Package size={15} color="#166534" />
            <span>
              <strong>
                {donation.quantity} {donation.unit}
              </strong>
            </span>
          </div>
          {showDonor && (
            <div className="donation-meta-item">
              <UserCheck size={15} color="#166534" />
              <span>{donation.donorName}</span>
            </div>
          )}
          <div className="donation-meta-item">
            <MapPin size={15} color="#166534" />
            <span
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {donation.pickupAddress}
            </span>
          </div>
          {showPrepTime && (
            <div className="donation-meta-item">
              <CalendarClock size={15} color="#4b5563" />
              <span>Prepared: {formatDateTime(donation.preparedAt)}</span>
            </div>
          )}
          <div className="donation-meta-item">
            <CalendarClock
              size={15}
              color={expired ? '#dc2626' : '#ea580c'}
            />
            <span style={{ color: expired ? '#dc2626' : undefined }}>
              Deadline: {formatDateTime(donation.collectionDeadline)}
            </span>
          </div>
        </div>

        {actions && <div className="donation-card-actions">{actions}</div>}
      </div>
    </article>
  );
}
