import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ban,
  Edit3,
  LayoutGrid,
  List,
  Package,
  PlusCircle,
  Search,
  Trash2,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import DonationCard from '../../components/DonationCard';
import Modal, { ConfirmDialog } from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import {
  EmptyState,
  Pagination,
  SkeletonGrid,
} from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { FOOD_CATEGORIES, QUANTITY_UNITS } from '../../services/mockData';
import { formatDateTime, toDateTimeLocalValue } from '../../utils/formatters';

export default function MyDonations({ historyOnly = false }) {
  const {
    user,
    donations,
    tasks,
    users,
    dataLoading,
    updateDonation,
    cancelDonation,
    deleteDonation,
    assignVolunteerTask,
    addToast,
  } = useAuth();

  const [viewMode, setViewMode] = useState('cards');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [confirmAction, setConfirmAction] = useState(null);
  const [assignTarget, setAssignTarget] = useState(null);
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

  const filteredDonations = useMemo(() => {
    return donations
      .filter((d) => d.donorId === user?.id)
      .filter((d) =>
        historyOnly
          ? d.status === 'Delivered' || d.status === 'Cancelled'
          : true
      )
      .filter((d) =>
        d.foodName.toLowerCase().includes(search.trim().toLowerCase())
      )
      .filter((d) =>
        statusFilter === 'All' ? true : d.status === statusFilter
      );
  }, [donations, user?.id, historyOnly, search, statusFilter]);

  const paginated = filteredDonations.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const openEditModal = (donation) => {
    setEditingItem(donation);
    setEditForm({
      foodName: donation.foodName,
      category: donation.category,
      description: donation.description,
      quantity: donation.quantity,
      unit: donation.unit,
      pickupAddress: donation.pickupAddress,
      collectionDeadline: toDateTimeLocalValue(donation.collectionDeadline),
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.foodName?.trim() || Number(editForm.quantity) <= 0) return;
    setBusy(true);
    try {
      await updateDonation(editingItem.id, {
        ...editForm,
        collectionDeadline: new Date(editForm.collectionDeadline).toISOString(),
      });
      setEditingItem(null);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setBusy(true);
    try {
      if (confirmAction.type === 'delete') {
        await deleteDonation(confirmAction.item.id);
      } else if (confirmAction.type === 'cancel') {
        await cancelDonation(confirmAction.item.id);
      }
      setConfirmAction(null);
    } finally {
      setBusy(false);
    }
  };

  const openAssignModal = (donation) => {
    setSelectedVolunteerId(activeVolunteers[0]?.id || '');
    setAssignTarget(donation);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignTarget || !selectedVolunteerId) return;
    setBusy(true);
    try {
      await assignVolunteerTask(assignTarget.id, selectedVolunteerId);
      setAssignTarget(null);
    } catch (err) {
      addToast(err.message || 'Failed to assign volunteer task.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout title={historyOnly ? 'Donation History' : 'My Donations'}>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {historyOnly ? 'Donation History' : 'My Food Donations'}
          </h1>
          <p className="page-subtitle">
            {historyOnly
              ? 'Completed deliveries and cancelled listings archive.'
              : 'Track, edit, cancel, or remove your published surplus food listings.'}
          </p>
        </div>
        <Link to="/donor/add-donation" className="btn btn-primary">
          <PlusCircle size={18} /> Add Donation
        </Link>
      </div>

      <div className="filter-bar">
        <div className="filter-search input-with-icon">
          <Search size={17} className="input-icon-left" />
          <input
            type="text"
            className="form-control has-left-icon"
            placeholder="Search by food name..."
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
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          {historyOnly ? (
            <>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </>
          ) : (
            <>
              <option value="Available">Available</option>
              <option value="Requested">Requested</option>
              <option value="Approved">Approved</option>
              <option value="Collected">Collected</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </>
          )}
        </select>

        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${
              viewMode === 'cards' ? 'btn-primary' : 'btn-outline'
            }`}
            onClick={() => setViewMode('cards')}
            aria-label="Card view"
          >
            <LayoutGrid size={16} /> Cards
          </button>
          <button
            type="button"
            className={`btn btn-sm ${
              viewMode === 'table' ? 'btn-primary' : 'btn-outline'
            }`}
            onClick={() => setViewMode('table')}
            aria-label="Table view"
          >
            <List size={16} /> Table
          </button>
        </div>
      </div>

      {dataLoading ? (
        <SkeletonGrid count={3} />
      ) : filteredDonations.length === 0 ? (
        <EmptyState
          icon={Package}
          title={
            historyOnly ? 'No Historical Donations Yet' : 'No Donations Found'
          }
          description="Try clearing your filters or publish a new surplus food donation."
          action={
            <Link to="/donor/add-donation" className="btn btn-primary">
              <PlusCircle size={17} /> Add Donation
            </Link>
          }
        />
      ) : viewMode === 'cards' ? (
        <>
          <div className="grid-3">
            {paginated.map((item) => {
              const canModify =
                item.status === 'Available' || item.status === 'Requested';
              const assignedTask = taskByDonationId.get(item.id);
              const canAssign = item.status === 'Approved' && !assignedTask;
              return (
                <DonationCard
                  key={item.id}
                  donation={item}
                  showDonor={false}
                  actions={
                    <>
                      {item.status === 'Requested' && (
                        <Link
                          to="/donor/requests"
                          className="btn btn-primary btn-sm"
                          style={{ flex: 1 }}
                        >
                          Review Request
                        </Link>
                      )}
                      {canAssign && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => openAssignModal(item)}
                        >
                          Assign Volunteer
                        </button>
                      )}
                      {canModify && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => openEditModal(item)}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                      )}
                      {canModify && (
                        <button
                          type="button"
                          className="btn btn-warning btn-sm"
                          onClick={() =>
                            setConfirmAction({ type: 'cancel', item })
                          }
                          title="Cancel donation"
                        >
                          <Ban size={14} />
                        </button>
                      )}
                      {canModify && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            setConfirmAction({ type: 'delete', item })
                          }
                          title="Delete donation"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </>
                  }
                />
              );
            })}
          </div>
          <div style={{ marginTop: '1.25rem' }} className="table-card">
            <Pagination
              currentPage={page}
              totalItems={filteredDonations.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </>
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Food</th>
                  <th>Quantity</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((item) => {
                  const canModify =
                    item.status === 'Available' || item.status === 'Requested';
                  return (
                    <tr key={item.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img
                            src={item.image}
                            alt={item.foodName}
                            className="table-thumb"
                          />
                          <div>
                            <strong>{item.foodName}</strong>
                            <div
                              style={{
                                fontSize: '0.78rem',
                                color: 'var(--color-text-muted)',
                              }}
                            >
                              {item.category}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        {item.quantity} {item.unit}
                      </td>
                      <td>{formatDateTime(item.collectionDeadline)}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.45rem' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            disabled={!canModify}
                            onClick={() => openEditModal(item)}
                          >
                            <Edit3 size={14} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() =>
                              setConfirmAction({ type: 'delete', item })
                            }
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={page}
            totalItems={filteredDonations.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        isOpen={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        title="Edit Food Donation"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setEditingItem(null)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-donation-form"
              className="btn btn-primary"
              disabled={busy}
            >
              {busy ? 'Saving...' : 'Save Changes'}
            </button>
          </>
        }
      >
        <form id="edit-donation-form" onSubmit={handleSaveEdit}>
          <div className="form-group">
            <label className="form-label">Food Name</label>
            <input
              type="text"
              className="form-control"
              required
              value={editForm.foodName || ''}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, foodName: e.target.value }))
              }
            />
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-control"
                value={editForm.category || FOOD_CATEGORIES[0]}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, category: e.target.value }))
                }
              >
                {FOOD_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Quantity &amp; Unit</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="number"
                  min="1"
                  required
                  className="form-control"
                  value={editForm.quantity || ''}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, quantity: e.target.value }))
                  }
                />
                <select
                  className="form-control"
                  style={{ width: 120 }}
                  value={editForm.unit || 'kg'}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, unit: e.target.value }))
                  }
                >
                  {QUANTITY_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Collection Deadline</label>
            <input
              type="datetime-local"
              className="form-control"
              required
              value={editForm.collectionDeadline || ''}
              onChange={(e) =>
                setEditForm((p) => ({
                  ...p,
                  collectionDeadline: e.target.value,
                }))
              }
            />
          </div>
          <div className="form-group">
            <label className="form-label">Pickup Address</label>
            <input
              type="text"
              className="form-control"
              required
              value={editForm.pickupAddress || ''}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, pickupAddress: e.target.value }))
              }
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              required
              value={editForm.description || ''}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, description: e.target.value }))
              }
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirm}
        loading={busy}
        confirmVariant={confirmAction?.type === 'delete' ? 'danger' : 'warning'}
        confirmText={
          confirmAction?.type === 'delete'
            ? 'Delete Donation'
            : 'Cancel Donation'
        }
        title={
          confirmAction?.type === 'delete'
            ? 'Delete Food Donation?'
            : 'Cancel Food Donation?'
        }
        message={
          confirmAction?.type === 'delete'
            ? `Are you sure you want to permanently remove "${confirmAction?.item?.foodName}"?`
            : `Cancel "${confirmAction?.item?.foodName}"? NGOs will no longer be able to request it.`
        }
      />

      <Modal
        isOpen={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title="Assign Volunteer for Pickup"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setAssignTarget(null)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="mydonations-assign-form"
              className="btn btn-primary"
              disabled={busy || !selectedVolunteerId}
            >
              {busy ? 'Assigning...' : 'Assign Task'}
            </button>
          </>
        }
      >
        <form id="mydonations-assign-form" onSubmit={handleAssignSubmit}>
          <p
            style={{
              fontSize: '0.92rem',
              color: 'var(--color-text-secondary)',
              marginBottom: '1rem',
            }}
          >
            Donation: <strong>{assignTarget?.foodName}</strong>
          </p>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="mydon-vol-select">
              Select Active Volunteer
            </label>
            {activeVolunteers.length === 0 ? (
              <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                No active volunteers found.
              </div>
            ) : (
              <select
                id="mydon-vol-select"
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
