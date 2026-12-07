import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Package,
  PlusCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import {
  EmptyState,
  FoodSafetyBanner,
  SimpleBarChart,
} from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/formatters';

export default function DonorDashboard() {
  const { user, donations, requests, handleRequestDecision } = useAuth();

  const myDonations = donations.filter((d) => d.donorId === user?.id);
  const myRequests = requests.filter((r) => r.donorId === user?.id);

  const availableCount = myDonations.filter(
    (d) => d.status === 'Available'
  ).length;
  const pendingReqCount = myRequests.filter(
    (r) => r.status === 'Pending'
  ).length;
  const completedCount = myDonations.filter(
    (d) => d.status === 'Delivered'
  ).length;

  const statusChartData = [
    {
      label: 'Available',
      value: myDonations.filter((d) => d.status === 'Available').length,
      color: 'linear-gradient(180deg, #4ade80, #16a34a)',
    },
    {
      label: 'Requested',
      value: myDonations.filter((d) => d.status === 'Requested').length,
      color: 'linear-gradient(180deg, #60a5fa, #2563eb)',
    },
    {
      label: 'Approved',
      value: myDonations.filter((d) => d.status === 'Approved').length,
      color: 'linear-gradient(180deg, #a78bfa, #7c3aed)',
    },
    {
      label: 'Collected',
      value: myDonations.filter((d) => d.status === 'Collected').length,
      color: 'linear-gradient(180deg, #fb923c, #ea580c)',
    },
    {
      label: 'Delivered',
      value: completedCount,
      color: 'linear-gradient(180deg, #22c55e, #166534)',
    },
  ];

  const pendingRequests = myRequests
    .filter((r) => r.status === 'Pending')
    .slice(0, 4);

  return (
    <DashboardLayout title="Donor Dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.fullName}</h1>
          <p className="page-subtitle">
            Manage surplus food listings and review NGO pickup requests.
          </p>
        </div>
        <Link to="/donor/add-donation" className="btn btn-primary">
          <PlusCircle size={18} /> Add Donation
        </Link>
      </div>

      <FoodSafetyBanner />

      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Total Donations</div>
            <div className="kpi-value">{myDonations.length}</div>
            <div className="kpi-sub">All published listings</div>
          </div>
          <div className="kpi-icon-box">
            <Package size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Available Donations</div>
            <div className="kpi-value">{availableCount}</div>
            <div className="kpi-sub">Open for NGO requests</div>
          </div>
          <div className="kpi-icon-box blue">
            <Clock size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Pending Requests</div>
            <div className="kpi-value">{pendingReqCount}</div>
            <div className="kpi-sub">Awaiting your approval</div>
          </div>
          <div className="kpi-icon-box orange">
            <ClipboardList size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Completed Donations</div>
            <div className="kpi-value">{completedCount}</div>
            <div className="kpi-sub">Successfully delivered</div>
          </div>
          <div className="kpi-icon-box purple">
            <CheckCircle2 size={22} />
          </div>
        </div>
      </div>

      <div className="chart-grid">
        <SimpleBarChart
          title="Donation Lifecycle Overview"
          subtitle="Current breakdown of your food listings by status"
          data={statusChartData}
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
            <h3 style={{ fontSize: '1.05rem' }}>Pending NGO Requests</h3>
            <Link
              to="/donor/requests"
              style={{
                fontSize: '0.84rem',
                color: 'var(--color-primary)',
                fontWeight: 600,
              }}
            >
              View All
            </Link>
          </div>

          {pendingRequests.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No Pending Requests"
              description="New NGO requests for your available donations will appear here."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {pendingRequests.map((req) => (
                <div
                  key={req.id}
                  style={{
                    padding: '0.85rem',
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
                      marginBottom: 4,
                    }}
                  >
                    <strong style={{ fontSize: '0.92rem' }}>
                      {req.ngoName}
                    </strong>
                    <StatusBadge status={req.status} />
                  </div>
                  <div
                    style={{
                      fontSize: '0.84rem',
                      color: 'var(--color-text-secondary)',
                      marginBottom: 8,
                    }}
                  >
                    {req.foodName} • {req.quantityLabel}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleRequestDecision(req, 'Approved')}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleRequestDecision(req, 'Rejected')}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="table-card">
        <div
          style={{
            padding: '1rem 1.25rem',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h3 style={{ fontSize: '1.05rem' }}>Recent Donations</h3>
          <Link
            to="/donor/my-donations"
            style={{
              fontSize: '0.85rem',
              fontWeight: 600,
              color: 'var(--color-primary)',
            }}
          >
            Manage All →
          </Link>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Food Item</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Collection Deadline</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {myDonations.slice(0, 5).map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img
                        src={item.image}
                        alt={item.foodName}
                        className="table-thumb"
                      />
                      <strong>{item.foodName}</strong>
                    </div>
                  </td>
                  <td>{item.category}</td>
                  <td>
                    {item.quantity} {item.unit}
                  </td>
                  <td>{formatDateTime(item.collectionDeadline)}</td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
