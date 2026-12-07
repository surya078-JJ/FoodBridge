import { Ban, CheckCircle2, Leaf, Package } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { SimpleBarChart } from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { FOOD_CATEGORIES } from '../../services/mockData';

export default function Reports() {
  const { donations, tasks } = useAuth();

  const totalDonations = donations.length;
  const deliveredDonations = donations.filter(
    (d) => d.status === 'Delivered'
  ).length;
  const cancelledDonations = donations.filter(
    (d) => d.status === 'Cancelled'
  ).length;

  const deliveredKg = donations
    .filter((d) => d.status === 'Delivered' && d.unit === 'kg')
    .reduce((sum, d) => sum + Number(d.quantity || 0), 0);

  const activeSavedUnits = donations
    .filter((d) => d.status !== 'Cancelled')
    .reduce((sum, d) => sum + Number(d.quantity || 0), 0);

  const categoryChart = FOOD_CATEGORIES.map((cat) => ({
    label: cat.split(' ')[0],
    value: donations.filter((d) => d.category === cat).length,
  }));

  const statusBreakdown = [
    'Available',
    'Requested',
    'Approved',
    'Collected',
    'Delivered',
    'Cancelled',
  ].map((status) => ({
    status,
    count: donations.filter((d) => d.status === status).length,
  }));

  return (
    <DashboardLayout title="Impact Reports">
      <div className="page-header">
        <div>
          <h1 className="page-title">Food Waste &amp; Delivery Reports</h1>
          <p className="page-subtitle">
            Platform-wide analytics on food rescued, successful deliveries, and
            cancellations.
          </p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Total Donations</div>
            <div className="kpi-value">{totalDonations}</div>
            <div className="kpi-sub">All recorded posts</div>
          </div>
          <div className="kpi-icon-box">
            <Package size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Delivered Donations</div>
            <div className="kpi-value">{deliveredDonations}</div>
            <div className="kpi-sub">
              {tasks.filter((t) => t.status === 'Delivered').length} volunteer
              trips completed
            </div>
          </div>
          <div className="kpi-icon-box">
            <CheckCircle2 size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Cancelled Donations</div>
            <div className="kpi-value">{cancelledDonations}</div>
            <div className="kpi-sub">Withdrawn before pickup</div>
          </div>
          <div className="kpi-icon-box orange">
            <Ban size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Food Saved Statistics</div>
            <div className="kpi-value">{activeSavedUnits}</div>
            <div className="kpi-sub">
              Total units ({deliveredKg} kg delivered directly)
            </div>
          </div>
          <div className="kpi-icon-box blue">
            <Leaf size={22} />
          </div>
        </div>
      </div>

      <div className="chart-grid">
        <SimpleBarChart
          title="Donations by Food Category"
          subtitle="Number of surplus listings per category"
          data={categoryChart}
        />

        <div className="table-card">
          <div
            style={{
              padding: '1rem 1.25rem',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            <h3 style={{ fontSize: '1.05rem' }}>Status Breakdown Summary</h3>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Count</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {statusBreakdown.map((row) => {
                  const pct = totalDonations
                    ? Math.round((row.count / totalDonations) * 100)
                    : 0;
                  return (
                    <tr key={row.status}>
                      <td>
                        <StatusBadge status={row.status} />
                      </td>
                      <td>
                        <strong>{row.count}</strong>
                      </td>
                      <td>{pct}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
