import { useMemo, useState } from 'react';
import { ClipboardList, Search, Truck } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, Pagination } from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/formatters';

export default function ManageRequests() {
  const {
    requests,
    donations,
    tasks,
    users,
    assignVolunteerTask,
    addToast,
  } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [assignReq, setAssignReq] = useState(null);
  const [selectedVolunteerId, setSelectedVolunteerId] = useState('');
  const [busy, setBusy] = useState(false);

  const pageSize = 6;

  const activeVolunteers = useMemo(
    () => users.filter((u) => u.role === 'Volunteer' && u.status === 'Active'),
    [users]
  );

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
      .map((r) => ({
        ...r,
        donation: donations.find((d) => d.id === r.donationId),
      }))
      .filter((r) =>
        `${r.ngoName} ${r.foodName} ${r.donorName}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
      .filter((r) =>
        statusFilter === 'All' ? true : r.status === statusFilter
      );
  }, [requests, donations, search, statusFilter]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openAssignModal = (req) => {
    setSelectedVolunteerId(activeVolunteers[0]?.id || '');
    setAssignReq(req);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignReq || !selectedVolunteerId) return;
    setBusy(true);
    try {
      await assignVolunteerTask(assignReq.donationId, selectedVolunteerId);
      setAssignReq(null);
    } catch (err) {
      addToast(err.message || 'Failed to assign volunteer task.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout title="Manage Requests">
      <div className="page-header">
        <div>
          <h1 className="page-title">All Donation Requests</h1>
          <p className="page-subtitle">
            Monitor NGO claims, donor approvals, and assign volunteers for
            approved pickups.
          </p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-search input-with-icon">
          <Search size={17} className="input-icon-left" />
          <input
            type="text"
            className="form-control has-left-icon"
            placeholder="Search by NGO, donor, or food..."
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
          title="No Requests Found"
          description="Donation requests submitted across the platform will appear here."
        />
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>NGO Details</th>
                  <th>Donation Details</th>
                  <th>Donor</th>
                  <th>Requested At</th>
                  <th>Request Status</th>
                  <th>Food Status</th>
                  <th>Volunteer Task</th>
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
                          {req.ngoPhone} • {req.ngoAddress}
                        </div>
                      </td>
                      <td>
                        <strong>{req.foodName}</strong>
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--color-text-muted)',
                          }}
                        >
                          {req.quantityLabel}
                        </div>
                      </td>
                      <td>{req.donorName}</td>
                      <td>{formatDateTime(req.requestedAt)}</td>
                      <td>
                        <StatusBadge status={req.status} />
                      </td>
                      <td>
                        <StatusBadge
                          status={req.donation?.status || req.status}
                        />
                      </td>
                      <td>
                        {assignedTask ? (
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
                        ) : req.status === 'Approved' ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => openAssignModal(req)}
                          >
                            <Truck size={14} /> Assign Volunteer
                          </button>
                        ) : (
                          <span
                            style={{
                              fontSize: '0.8rem',
                              color: 'var(--color-text-muted)',
                            }}
                          >
                            Await approval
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
        isOpen={Boolean(assignReq)}
        onClose={() => setAssignReq(null)}
        title="Assign Volunteer to Approved Request"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setAssignReq(null)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="admin-assign-vol-form"
              className="btn btn-primary"
              disabled={busy || !selectedVolunteerId}
            >
              {busy ? 'Assigning...' : 'Assign Task'}
            </button>
          </>
        }
      >
        <form id="admin-assign-vol-form" onSubmit={handleAssignSubmit}>
          <p
            style={{
              fontSize: '0.92rem',
              color: 'var(--color-text-secondary)',
              marginBottom: '1rem',
            }}
          >
            Food: <strong>{assignReq?.foodName}</strong> → NGO:{' '}
            <strong>{assignReq?.ngoName}</strong>
          </p>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="admin-vol-select">
              Select Active Volunteer
            </label>
            {activeVolunteers.length === 0 ? (
              <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                No active volunteers available.
              </div>
            ) : (
              <select
                id="admin-vol-select"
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
