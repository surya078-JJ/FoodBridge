import { Link } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardList,
  HandHeart,
  Package,
  Truck,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { SimpleBarChart } from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/formatters';

export default function AdminDashboard() {
  const { users, donations, requests } = useAuth();

  const donorCount = users.filter((u) => u.role === 'Food Donor').length;
  const ngoCount = users.filter((u) => u.role === 'NGO').length;
  const volunteerCount = users.filter((u) => u.role === 'Volunteer').length;
  const pendingReqCount = requests.filter(
    (r) => r.status === 'Pending'
  ).length;
  const completedDeliveries = donations.filter(
    (d) => d.status === 'Delivered'
  ).length;

  const donationChart = [
    {
      label: 'Available',
      value: donations.filter((d) => d.status === 'Available').length,
      color: 'linear-gradient(180deg, #4ade80, #16a34a)',
    },
    {
      label: 'Requested',
      value: donations.filter((d) => d.status === 'Requested').length,
      color: 'linear-gradient(180deg, #60a5fa, #2563eb)',
    },
    {
      label: 'Approved',
      value: donations.filter((d) => d.status === 'Approved').length,
      color: 'linear-gradient(180deg, #a78bfa, #7c3aed)',
    },
    {
      label: 'Collected',
      value: donations.filter((d) => d.status === 'Collected').length,
      color: 'linear-gradient(180deg, #fb923c, #ea580c)',
    },
    {
      label: 'Delivered',
      value: completedDeliveries,
      color: 'linear-gradient(180deg, #22c55e, #166534)',
    },
    {
      label: 'Cancelled',
      value: donations.filter((d) => d.status === 'Cancelled').length,
      color: 'linear-gradient(180deg, #f87171, #dc2626)',
    },
  ];

  const userChart = [
    { label: 'Donors', value: donorCount },
    { label: 'NGOs', value: ngoCount },
    { label: 'Volunteers', value: volunteerCount },
    {
      label: 'Admins',
      value: users.filter((u) => u.role === 'Admin').length,
    },
  ];

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Administration</h1>
          <p className="page-subtitle">
            Monitor FoodBridge users, surplus donations, NGO requests, and
            delivery metrics.
          </p>
        </div>
        <Link to="/admin/reports" className="btn btn-primary">
          <BarChart3 size={18} /> View Impact Reports
        </Link>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Total Users</div>
            <div className="kpi-value">{users.length}</div>
            <div className="kpi-sub">Registered accounts</div>
          </div>
          <div className="kpi-icon-box">
            <Users size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Total Donors</div>
            <div className="kpi-value">{donorCount}</div>
            <div className="kpi-sub">Active food providers</div>
          </div>
          <div className="kpi-icon-box blue">
            <HandHeart size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Total NGOs</div>
            <div className="kpi-value">{ngoCount}</div>
            <div className="kpi-sub">Verified shelters</div>
          </div>
          <div className="kpi-icon-box purple">
            <Building2 size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Total Volunteers</div>
            <div className="kpi-value">{volunteerCount}</div>
            <div className="kpi-sub">Pickup &amp; delivery fleet</div>
          </div>
          <div className="kpi-icon-box orange">
            <Truck size={22} />
          </div>
        </div>
      </div>

      <div className="kpi-grid kpi-grid-3">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Total Donations</div>
            <div className="kpi-value">{donations.length}</div>
            <div className="kpi-sub">Published across platform</div>
          </div>
          <div className="kpi-icon-box">
            <Package size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Pending Requests</div>
            <div className="kpi-value">{pendingReqCount}</div>
            <div className="kpi-sub">Awaiting donor confirmation</div>
          </div>
          <div className="kpi-icon-box blue">
            <ClipboardList size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Completed Deliveries</div>
            <div className="kpi-value">{completedDeliveries}</div>
            <div className="kpi-sub">Meals safely delivered</div>
          </div>
          <div className="kpi-icon-box">
            <CheckCircle2 size={22} />
          </div>
        </div>
      </div>

      <div className="chart-grid">
        <SimpleBarChart
          title="Donations by Current Status"
          subtitle="Live distribution across all platform listings"
          data={donationChart}
        />
        <SimpleBarChart
          title="User Distribution by Role"
          subtitle="Registered community stakeholders"
          data={userChart}
        />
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
          <h3 style={{ fontSize: '1.05rem' }}>Recent Platform Donations</h3>
          <Link
            to="/admin/donations"
            style={{
              fontSize: '0.85rem',
              fontWeight: 600,
              color: 'var(--color-primary)',
            }}
          >
            Manage Donations →
          </Link>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Food Item</th>
                <th>Donor</th>
                <th>Quantity</th>
                <th>Deadline</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {donations.slice(0, 5).map((d) => (
                <tr key={d.id}>
                  <td>
                    <strong>{d.foodName}</strong>
                  </td>
                  <td>{d.donorName}</td>
                  <td>
                    {d.quantity} {d.unit}
                  </td>
                  <td>{formatDateTime(d.collectionDeadline)}</td>
                  <td>
                    <StatusBadge status={d.status} />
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
