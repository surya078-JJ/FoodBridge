import { useMemo, useState } from 'react';
import { Eye, Package, Search, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import Modal, { ConfirmDialog } from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, Pagination } from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { FOOD_CATEGORIES } from '../../services/mockData';
import { formatDateTime } from '../../utils/formatters';

export default function ManageDonations() {
  const { donations, deleteDonation } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(null);
  const [busy, setBusy] = useState(false);

  const pageSize = 6;

  const filtered = useMemo(() => {
    return donations
      .filter((d) =>
        `${d.foodName} ${d.donorName} ${d.pickupAddress}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
      .filter((d) => (category === 'All' ? true : d.category === category))
      .filter((d) =>
        statusFilter === 'All' ? true : d.status === statusFilter
      );
  }, [donations, search, category, statusFilter]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleRemove = async () => {
    if (!confirmRemove) return;
    setBusy(true);
    try {
      await deleteDonation(confirmRemove.id);
      setConfirmRemove(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout title="Manage Donations">
      <div className="page-header">
        <div>
          <h1 className="page-title">All Food Donations</h1>
          <p className="page-subtitle">
            Inspect donation listings and remove inappropriate or unsafe posts.
          </p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-search input-with-icon">
          <Search size={17} className="input-icon-left" />
          <input
            type="text"
            className="form-control has-left-icon"
            placeholder="Search by food, donor, or address..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="form-control filter-select"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Categories</option>
          {FOOD_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          className="form-control filter-select"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Statuses</option>
          <option value="Available">Available</option>
          <option value="Requested">Requested</option>
          <option value="Approved">Approved</option>
          <option value="Collected">Collected</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No Donations Match Filter"
          description="Try clearing search or category filters."
        />
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Food Item</th>
                  <th>Donor</th>
                  <th>Quantity</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img
                          src={d.image}
                          alt={d.foodName}
                          className="table-thumb"
                        />
                        <div>
                          <strong>{d.foodName}</strong>
                          <div
                            style={{
                              fontSize: '0.78rem',
                              color: 'var(--color-text-muted)',
                            }}
                          >
                            {d.category}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{d.donorName}</td>
                    <td>
                      {d.quantity} {d.unit}
                    </td>
                    <td>{formatDateTime(d.collectionDeadline)}</td>
                    <td>
                      <StatusBadge status={d.status} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.45rem' }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setSelected(d)}
                        >
                          <Eye size={14} /> Details
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setConfirmRemove(d)}
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.foodName || 'Donation Details'}
        footer={
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setSelected(null)}
          >
            Close
          </button>
        }
      >
        {selected && (
          <div>
            <img
              src={selected.image}
              alt={selected.foodName}
              style={{
                width: '100%',
                height: 210,
                objectFit: 'cover',
                borderRadius: 12,
                marginBottom: '1rem',
              }}
            />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '0.75rem',
              }}
            >
              <strong>
                {selected.category} • {selected.quantity} {selected.unit}
              </strong>
              <StatusBadge status={selected.status} />
            </div>
            <p
              style={{
                color: 'var(--color-text-secondary)',
                marginBottom: '1rem',
              }}
            >
              {selected.description}
            </p>
            <div style={{ display: 'grid', gap: 6, fontSize: '0.9rem' }}>
              <div>
                <strong>Donor:</strong> {selected.donorName} (
                {selected.contactNumber})
              </div>
              <div>
                <strong>Pickup Address:</strong> {selected.pickupAddress}
              </div>
              <div>
                <strong>Prepared At:</strong>{' '}
                {formatDateTime(selected.preparedAt)}
              </div>
              <div>
                <strong>Collection Deadline:</strong>{' '}
                {formatDateTime(selected.collectionDeadline)}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmRemove)}
        onClose={() => setConfirmRemove(null)}
        onConfirm={handleRemove}
        loading={busy}
        title="Remove Inappropriate Post?"
        confirmText="Remove Donation"
        message={`Remove "${confirmRemove?.foodName}" posted by ${confirmRemove?.donorName}?`}
      />
    </DashboardLayout>
  );
}
