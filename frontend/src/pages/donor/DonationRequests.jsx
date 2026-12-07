import { useMemo, useState } from 'react';
import { Check, ClipboardList, Search, Truck, X } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, Pagination } from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/formatters';

export default function DonationRequests() {
  const {
    user,
    requests,
    tasks,
    users,
    handleRequestDecision,
    assignVolunteerTask,
    addToast,
  } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [processingId, setProcessingId] = useState(null);

  const [assignModal, setAssignModal] = useState(null); // { mode: 'approve' | 'assign', request }
  const [selectedVolunteerId, setSelectedVolunteerId] = useState('');

  const pageSize = 6;

  const activeVolunteers = useMemo(() => {
    return users.filter(
      (u) => u.role === 'Volunteer' && u.status === 'Active'
    );
  }, [users]);

  const taskByDonationId = useMemo(() => {
    const map = new Map();
    for (const t of tasks) {
      if (t.status !== 'Cancelled') {
        map.set(t.donationId, t);
      }
    }
    return map;
  }, [tasks]);

  const filtered = useMemo(() => {
    return requests
      .filter((r) => r.donorId === user?.id)
      .filter((r) =>
        `${r.ngoName} ${r.foodName}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
      .filter((r) =>
        statusFilter === 'All' ? true : r.status === statusFilter
      );
  }, [requests, user?.id, search, statusFilter]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openVolunteerModal = (mode, req) => {
    setSelectedVolunteerId(activeVolunteers[0]?.id || '');
    setAssignModal({ mode, request: req });
  };

  const handleReject = async (req) => {
    setProcessingId(req.id);
    try {
      await handleRequestDecision(req, 'Rejected');
    } catch (err) {
      addToast(err.message || 'Failed to reject request.', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!assignModal) return;
    const { mode, request } = assignModal;
    setProcessingId(request.id);
    try {
      if (mode === 'approve') {
        await handleRequestDecision(
          request,
          'Approved',
          selectedVolunteerId || null
        );
      } else {
        await assignVolunteerTask(request.donationId, selectedVolunteerId);
      }
      setAssignModal(null);
    } catch (err) {
      addToast(err.message || 'Failed to assign volunteer task.', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <DashboardLayout title="Donation Requests">
      <div className="page-header">
        <div>
          <h1 className="page-title">NGO Donation Requests</h1>
          <p className="page-subtitle">
            Review incoming NGO pickup requests and assign a volunteer for
            delivery.
          </p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-search input-with-icon">
          <Search size={17} className="input-icon-left" />
          <input
            type="text"
            className="form-control has-left-icon"
            placeholder="Search by NGO or food item..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="form-control filter-select"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No Donation Requests Found"
          description="Requests submitted by NGOs for your food donations will show up here."
        />
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>NGO Name</th>
                  <th>Requested Donation</th>
                  <th>Request Date</th>
                  <th>Note</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((req) => {
                  const assignedTask = taskByDonationId.get(req.donationId);
                  return (
                    <tr key={req.id}>
                      <td>
                        <strong>{req.ngoName}</strong>
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--color-text-muted)',
                          }}
                        >
                          {req.ngoPhone}
                        </div>
                      </td>
                      <td>
                        <div>{req.foodName}</div>
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--color-text-muted)',
                          }}
                        >
                          {req.quantityLabel}
                        </div>
                      </td>
                      <td>{formatDateTime(req.requestedAt)}</td>
                      <td style={{ maxWidth: 240, fontSize: '0.84rem' }}>
                        {req.note}
                      </td>
                      <td>
                        <StatusBadge status={req.status} />
                      </td>
                      <td>
                        {req.status === 'Pending' ? (
                          <div style={{ display: 'flex', gap: '0.45rem' }}>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={processingId === req.id}
                              onClick={() => openVolunteerModal('approve', req)}
                            >
                              <Check size={14} /> Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              disabled={processingId === req.id}
                              onClick={() => handleReject(req)}
                            >
                              <X size={14} /> Reject
                            </button>
                          </div>
                        ) : req.status === 'Approved' && !assignedTask ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={processingId === req.id}
                            onClick={() => openVolunteerModal('assign', req)}
                          >
                            <Truck size={14} /> Assign Volunteer
                          </button>
                        ) : assignedTask ? (
                          <span
                            style={{
                              fontSize: '0.82rem',
                              color: 'var(--color-primary)',
                              fontWeight: 600,
                            }}
                          >
                            {assignedTask.volunteerName || 'Volunteer'} (
                            {assignedTask.status})
                          </span>
                        ) : (
                          <span
                            style={{
                              fontSize: '0.82rem',
                              color: 'var(--color-text-muted)',
                            }}
                          >
                            Decision recorded
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={page}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      )}

      <Modal
        isOpen={Boolean(assignModal)}
        onClose={() => setAssignModal(null)}
        title={
          assignModal?.mode === 'approve'
            ? 'Approve Request & Assign Volunteer'
            : 'Assign Volunteer for Pickup'
        }
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setAssignModal(null)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="assign-volunteer-form"
              className="btn btn-primary"
              disabled={
                processingId === assignModal?.request?.id ||
                (assignModal?.mode === 'assign' && !selectedVolunteerId)
              }
            >
              {processingId === assignModal?.request?.id
                ? 'Assigning...'
                : assignModal?.mode === 'approve'
                  ? 'Approve & Assign Task'
                  : 'Assign Task'}
            </button>
          </>
        }
      >
        <form id="assign-volunteer-form" onSubmit={handleModalSubmit}>
          <p
            style={{
              fontSize: '0.92rem',
              color: 'var(--color-text-secondary)',
              marginBottom: '1rem',
            }}
          >
            Food item: <strong>{assignModal?.request?.foodName}</strong> for{' '}
            <strong>{assignModal?.request?.ngoName}</strong>
          </p>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="req-volunteer-select">
              Select Active Volunteer
            </label>
            {activeVolunteers.length === 0 ? (
              <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                No active volunteers found yet. Register a volunteer account
                first.
              </div>
            ) : (
              <select
                id="req-volunteer-select"
                className="form-control"
                value={selectedVolunteerId}
                onChange={(e) => setSelectedVolunteerId(e.target.value)}
                required
              >
                {activeVolunteers.map((vol) => (
                  <option key={vol.id} value={vol.id}>
                    {vol.fullName} ({vol.phone})
                  </option>
                ))}
              </select>
            )}
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
