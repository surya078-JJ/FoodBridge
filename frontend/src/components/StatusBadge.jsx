const STATUS_CLASS_MAP = {
  Available: 'status-available',
  Requested: 'status-requested',
  Pending: 'status-pending',
  Approved: 'status-approved',
  Assigned: 'status-assigned',
  Collected: 'status-collected',
  Delivered: 'status-delivered',
  Completed: 'status-completed',
  Cancelled: 'status-cancelled',
  Rejected: 'status-rejected',
  Expired: 'status-expired',
  Active: 'status-available',
  Suspended: 'status-cancelled',
};

export default function StatusBadge({ status }) {
  const cls = STATUS_CLASS_MAP[status] || 'status-requested';
  return (
    <span className={`status-badge ${cls}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
}
