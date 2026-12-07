import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  PackageCheck,
  Utensils,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import DonationCard from '../../components/DonationCard';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, SimpleBarChart } from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime, isDeadlineExpired } from '../../utils/formatters';

export default function NGODashboard() {
  const { user, donations, requests } = useAuth();

  const availableDonations = donations.filter(
    (d) => d.status === 'Available' && !isDeadlineExpired(d.collectionDeadline)
  );
  const myRequests = requests.filter((r) => r.ngoId === user?.id);
  const approvedRequests = myRequests.filter((r) => r.status === 'Approved');
  const completedDeliveries = approvedRequests.filter((r) => {
    const linked = donations.find((d) => d.id === r.donationId);
    return linked?.status === 'Delivered';
  });

  const chartData = [
    {
      label: 'Available',
      value: availableDonations.length,
      color: 'linear-gradient(180deg, #4ade80, #16a34a)',
    },
    {
      label: 'Pending',
      value: myRequests.filter((r) => r.status === 'Pending').length,
      color: 'linear-gradient(180deg, #60a5fa, #2563eb)',
    },
    {
      label: 'Approved',
      value: approvedRequests.length,
      color: 'linear-gradient(180deg, #a78bfa, #7c3aed)',
    },
    {
      label: 'Delivered',
      value: completedDeliveries.length,
      color: 'linear-gradient(180deg, #22c55e, #166534)',
    },
  ];

  return (
    <DashboardLayout title="NGO Dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.fullName}</h1>
          <p className="page-subtitle">
            Browse fresh surplus donations and track incoming community
            deliveries.
          </p>
        </div>
        <Link to="/ngo/available-food" className="btn btn-primary">
          <Utensils size={18} /> Browse Available Food
        </Link>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Available Donations</div>
            <div className="kpi-value">{availableDonations.length}</div>
            <div className="kpi-sub">Ready to claim right now</div>
          </div>
          <div className="kpi-icon-box">
            <Utensils size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">My Requests</div>
            <div className="kpi-value">{myRequests.length}</div>
            <div className="kpi-sub">Total submitted requests</div>
          </div>
          <div className="kpi-icon-box blue">
            <ClipboardList size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Approved Requests</div>
            <div className="kpi-value">{approvedRequests.length}</div>
            <div className="kpi-sub">Confirmed by food donors</div>
          </div>
          <div className="kpi-icon-box purple">
            <CheckCircle2 size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Completed Deliveries</div>
            <div className="kpi-value">{completedDeliveries.length}</div>
            <div className="kpi-sub">Received at shelter</div>
          </div>
          <div className="kpi-icon-box orange">
            <PackageCheck size={22} />
          </div>
        </div>
      </div>

      <div className="chart-grid">
        <SimpleBarChart
          title="NGO Food Sourcing Activity"
          subtitle="Available opportunities vs your request pipeline"
          data={chartData}
        />

        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem',
            }}
          >
            <h3 style={{ fontSize: '1.05rem' }}>Recent Requests</h3>
            <Link
              to="/ngo/my-requests"
              style={{
                fontSize: '0.84rem',
                fontWeight: 600,
                color: 'var(--color-primary)',
              }}
            >
              View All
            </Link>
          </div>
          {myRequests.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No Requests Yet"
              description="Browse Available Food to submit your first request."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {myRequests.slice(0, 4).map((req) => (
                <div
                  key={req.id}
                  style={{
                    padding: '0.8rem',
                    borderRadius: 10,
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                    }}
                  >
                    <strong style={{ fontSize: '0.9rem' }}>{req.foodName}</strong>
                    <StatusBadge status={req.status} />
                  </div>
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--color-text-secondary)',
                      marginTop: 4,
                    }}
                  >
                    {req.donorName} • {formatDateTime(req.requestedAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.2rem' }}>Latest Available Donations</h2>
      </div>
      {availableDonations.length === 0 ? (
        <EmptyState
          icon={Utensils}
          title="No Surplus Food Available Right Now"
          description="Check back soon as local donors publish fresh meals."
        />
      ) : (
        <div className="grid-3">
          {availableDonations.slice(0, 3).map((d) => (
            <DonationCard
              key={d.id}
              donation={d}
              showPrepTime
              actions={
                <Link
                  to={`/ngo/donations/${d.id}`}
                  className="btn btn-primary btn-sm btn-block"
                >
                  View Details &amp; Request
                </Link>
              }
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
