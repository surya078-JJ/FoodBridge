import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Phone,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, FoodSafetyBanner } from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime, isDeadlineExpired } from '../../utils/formatters';

export function DeliveryProgressTracker({ status }) {
  const stepIndex =
    status === 'Delivered' ? 2 : status === 'Collected' ? 1 : 0;

  return (
    <div className="progress-tracker" aria-label="Delivery progress">
      <div
        className={`tracker-step ${
          stepIndex > 0 ? 'done' : stepIndex === 0 ? 'active' : ''
        }`}
      >
        <span className="tracker-dot">
          {stepIndex > 0 ? <Check size={13} /> : '1'}
        </span>
        <span>Assigned</span>
      </div>

      <div className={`tracker-line ${stepIndex >= 1 ? 'done' : ''}`} />

      <div
        className={`tracker-step ${
          stepIndex > 1 ? 'done' : stepIndex === 1 ? 'active' : ''
        }`}
      >
        <span className="tracker-dot">
          {stepIndex > 1 ? <Check size={13} /> : '2'}
        </span>
        <span>Collected</span>
      </div>

      <div className={`tracker-line ${stepIndex >= 2 ? 'done' : ''}`} />

      <div className={`tracker-step ${stepIndex === 2 ? 'done' : ''}`}>
        <span className="tracker-dot">
          {stepIndex === 2 ? <Check size={13} /> : '3'}
        </span>
        <span>Delivered</span>
      </div>
    </div>
  );
}

export default function AssignedTasks() {
  const { user, tasks, acceptVolunteerTask, advanceVolunteerTask } = useAuth();
  const [busyId, setBusyId] = useState(null);

  const { actionableTasks, hiddenExpiredCount } = useMemo(() => {
    const mine = tasks.filter(
      (t) => !t.volunteerId || t.volunteerId === user?.id
    );
    const expired = mine.filter(
      (t) => t.status === 'Assigned' && isDeadlineExpired(t.collectionDeadline)
    );
    // Do not display expired collection tasks as actionable tasks
    const actionable = mine.filter(
      (t) =>
        t.status !== 'Delivered' &&
        !(t.status === 'Assigned' && isDeadlineExpired(t.collectionDeadline))
    );
    return {
      actionableTasks: actionable,
      hiddenExpiredCount: expired.length,
    };
  }, [tasks, user?.id]);

  const handleAccept = async (taskId) => {
    setBusyId(taskId);
    try {
      await acceptVolunteerTask(taskId);
    } finally {
      setBusyId(null);
    }
  };

  const handleAdvance = async (task, nextStatus) => {
    setBusyId(task.id);
    try {
      await advanceVolunteerTask(task, nextStatus);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardLayout title="Assigned Tasks">
      <div className="page-header">
        <div>
          <h1 className="page-title">Assigned Collection Tasks</h1>
          <p className="page-subtitle">
            Accept pickups, collect food before the deadline, and confirm NGO
            delivery.
          </p>
        </div>
      </div>

      <FoodSafetyBanner />

      {hiddenExpiredCount > 0 && (
        <div className="alert alert-info">
          <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            <strong>{hiddenExpiredCount}</strong> expired collection task
            {hiddenExpiredCount > 1 ? 's were' : ' was'} automatically hidden
            because the collection deadline has passed.
          </span>
        </div>
      )}

      {actionableTasks.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No Actionable Tasks Right Now"
          description="When donors approve NGO requests, new non-expired pickup tasks will appear here."
        />
      ) : (
        <div style={{ display: 'grid', gap: '1.15rem' }}>
          {actionableTasks.map((task) => (
            <div key={task.id} className="card">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '0.75rem',
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: 4 }}>
                    {task.foodName}
                  </h3>
                  <span
                    style={{
                      fontSize: '0.85rem',
                      color: 'var(--color-primary)',
                      fontWeight: 600,
                    }}
                  >
                    <Package
                      size={14}
                      style={{ display: 'inline', verticalAlign: '-2px' }}
                    />{' '}
                    {task.quantityLabel} • {task.category}
                  </span>
                </div>
                <StatusBadge status={task.status} />
              </div>

              <DeliveryProgressTracker status={task.status} />

              <div className="grid-2" style={{ gap: '1rem', marginTop: '0.75rem' }}>
                <div
                  style={{
                    padding: '0.9rem',
                    borderRadius: 10,
                    backgroundColor: 'var(--color-bg)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      color: 'var(--color-text-muted)',
                      marginBottom: 6,
                    }}
                  >
                    Pickup From (Donor)
                  </div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>
                    {task.donorName}
                  </div>
                  <div
                    className="donation-meta-item"
                    style={{ fontSize: '0.86rem', marginBottom: 4 }}
                  >
                    <MapPin size={15} color="#166534" />
                    <span>{task.pickupAddress}</span>
                  </div>
                  <div
                    className="donation-meta-item"
                    style={{ fontSize: '0.86rem' }}
                  >
                    <Phone size={15} color="#166534" />
                    <span>{task.donorPhone}</span>
                  </div>
                </div>

                <div
                  style={{
                    padding: '0.9rem',
                    borderRadius: 10,
                    backgroundColor: 'var(--color-bg)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      color: 'var(--color-text-muted)',
                      marginBottom: 6,
                    }}
                  >
                    Deliver To (NGO)
                  </div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>
                    {task.ngoName}
                  </div>
                  <div
                    className="donation-meta-item"
                    style={{ fontSize: '0.86rem', marginBottom: 4 }}
                  >
                    <MapPin size={15} color="#166534" />
                    <span>{task.ngoDeliveryAddress}</span>
                  </div>
                  <div
                    className="donation-meta-item"
                    style={{ fontSize: '0.86rem' }}
                  >
                    <Phone size={15} color="#166534" />
                    <span>{task.ngoPhone}</span>
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  marginTop: '1rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--color-border)',
                }}
              >
                <div
                  className="donation-meta-item"
                  style={{ fontSize: '0.88rem', color: '#ea580c', fontWeight: 600 }}
                >
                  <Clock size={16} />
                  <span>
                    Collection Deadline:{' '}
                    {formatDateTime(task.collectionDeadline)}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  {task.status === 'Assigned' && !task.accepted && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={busyId === task.id}
                      onClick={() => handleAccept(task.id)}
                    >
                      <Check size={16} /> Accept Task
                    </button>
                  )}

                  {task.status === 'Assigned' && task.accepted && (
                    <button
                      type="button"
                      className="btn btn-warning"
                      disabled={busyId === task.id}
                      onClick={() => handleAdvance(task, 'Collected')}
                    >
                      <Truck size={16} /> Mark as Collected
                    </button>
                  )}

                  {task.status === 'Collected' && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={busyId === task.id}
                      onClick={() => handleAdvance(task, 'Delivered')}
                    >
                      <CheckCircle2 size={16} /> Mark as Delivered
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
