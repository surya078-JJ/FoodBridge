import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  PackageCheck,
  Truck,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import {
  EmptyState,
  FoodSafetyBanner,
  SimpleBarChart,
} from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime, isDeadlineExpired } from '../../utils/formatters';

export default function VolunteerDashboard() {
  const { user, tasks } = useAuth();

  const myTasks = tasks.filter(
    (t) => !t.volunteerId || t.volunteerId === user?.id
  );

  // Actionable tasks exclude expired collection deadlines
  const activeAssigned = myTasks.filter(
    (t) => t.status === 'Assigned' && !isDeadlineExpired(t.collectionDeadline)
  );
  const collectedTasks = myTasks.filter((t) => t.status === 'Collected');
  const completedTasks = myTasks.filter((t) => t.status === 'Delivered');

  const chartData = [
    {
      label: 'Pending Pickup',
      value: activeAssigned.length,
      color: 'linear-gradient(180deg, #a78bfa, #7c3aed)',
    },
    {
      label: 'Collected',
      value: collectedTasks.length,
      color: 'linear-gradient(180deg, #fb923c, #ea580c)',
    },
    {
      label: 'Delivered',
      value: completedTasks.length,
      color: 'linear-gradient(180deg, #22c55e, #166534)',
    },
  ];

  return (
    <DashboardLayout title="Volunteer Dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Hello, {user?.fullName}</h1>
          <p className="page-subtitle">
            View assigned pickups, collect fresh surplus food, and deliver to
            NGOs.
          </p>
        </div>
        <Link to="/volunteer/assigned-tasks" className="btn btn-primary">
          <ClipboardList size={18} /> Open Assigned Tasks
        </Link>
      </div>

      <FoodSafetyBanner />

      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Assigned Tasks</div>
            <div className="kpi-value">
              {activeAssigned.length + collectedTasks.length}
            </div>
            <div className="kpi-sub">Active non-expired tasks</div>
          </div>
          <div className="kpi-icon-box purple">
            <ClipboardList size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Pending Collections</div>
            <div className="kpi-value">{activeAssigned.length}</div>
            <div className="kpi-sub">Ready for donor pickup</div>
          </div>
          <div className="kpi-icon-box blue">
            <Clock size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Collected Food</div>
            <div className="kpi-value">{collectedTasks.length}</div>
            <div className="kpi-sub">In transit to NGO</div>
          </div>
          <div className="kpi-icon-box orange">
            <Truck size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Completed Deliveries</div>
            <div className="kpi-value">{completedTasks.length}</div>
            <div className="kpi-sub">Delivered safely</div>
          </div>
          <div className="kpi-icon-box">
            <CheckCircle2 size={22} />
          </div>
        </div>
      </div>

      <div className="chart-grid">
        <SimpleBarChart
          title="Delivery Progress Overview"
          subtitle="Breakdown of your active and completed delivery tasks"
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
            <h3 style={{ fontSize: '1.05rem' }}>Urgent Pickups</h3>
            <Link
              to="/volunteer/assigned-tasks"
              style={{
                fontSize: '0.84rem',
                fontWeight: 600,
                color: 'var(--color-primary)',
              }}
            >
              Manage Tasks →
            </Link>
          </div>

          {activeAssigned.length === 0 && collectedTasks.length === 0 ? (
            <EmptyState
              icon={PackageCheck}
              title="All Caught Up!"
              description="No pending food pickups at the moment."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {[...activeAssigned, ...collectedTasks].slice(0, 3).map((t) => (
                <div
                  key={t.id}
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
                      marginBottom: 4,
                    }}
                  >
                    <strong style={{ fontSize: '0.92rem' }}>
                      {t.foodName}
                    </strong>
                    <StatusBadge status={t.status} />
                  </div>
                  <div
                    style={{
                      fontSize: '0.82rem',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    Pickup: {t.donorName} → Deliver: {t.ngoName}
                  </div>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: '#ea580c',
                      marginTop: 4,
                    }}
                  >
                    Deadline: {formatDateTime(t.collectionDeadline)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
