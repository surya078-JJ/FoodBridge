import { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { ConfirmDialog } from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, Pagination } from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { USER_ROLES } from '../../services/mockData';

export default function ManageUsers({ roleFilterDefault = 'All' }) {
  const { user: currentUser, users, toggleUserStatus, removeUser } = useAuth();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState(roleFilterDefault);
  const [page, setPage] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const pageSize = 6;

  // Keep synced when navigating between /admin/users, /admin/donors, /admin/ngos, /admin/volunteers
  const effectiveRole =
    roleFilterDefault !== 'All' ? roleFilterDefault : roleFilter;

  const titleMap = {
    All: 'Manage All Users',
    'Food Donor': 'Registered Food Donors',
    NGO: 'Registered NGOs',
    Volunteer: 'Registered Volunteers',
  };

  const filtered = useMemo(() => {
    return users
      .filter((u) => (effectiveRole === 'All' ? true : u.role === effectiveRole))
      .filter((u) =>
        `${u.fullName} ${u.email} ${u.phone}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      );
  }, [users, effectiveRole, search]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setBusy(true);
    try {
      await removeUser(confirmDelete.id);
      setConfirmDelete(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout title={titleMap[roleFilterDefault] || 'Users'}>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {titleMap[roleFilterDefault] || 'User Management'}
          </h1>
          <p className="page-subtitle">
            Inspect user accounts, toggle account status, or remove inactive
            records.
          </p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-search input-with-icon">
          <Search size={17} className="input-icon-left" />
          <input
            type="text"
            className="form-control has-left-icon"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {roleFilterDefault === 'All' && (
          <select
            className="form-control filter-select"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Roles</option>
            {USER_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Users Found"
          description="No registered users matched your current filter."
        />
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Account Status</th>
                  <th>Manage Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.fullName}</strong>
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--color-text-muted)',
                          }}
                        >
                          {u.address}
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td>{u.phone}</td>
                      <td>
                        <span className="status-badge status-requested">
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <StatusBadge status={u.status} />
                      </td>
                      <td>
                        {isSelf ? (
                          <span
                            style={{
                              fontSize: '0.82rem',
                              color: 'var(--color-text-muted)',
                            }}
                          >
                            Current Admin
                          </span>
                        ) : (
                          <div style={{ display: 'flex', gap: '0.45rem' }}>
                            <button
                              type="button"
                              className={`btn btn-sm ${
                                u.status === 'Active'
                                  ? 'btn-warning'
                                  : 'btn-primary'
                              }`}
                              onClick={() => toggleUserStatus(u)}
                            >
                              {u.status === 'Active' ? (
                                <>
                                  <Ban size={14} /> Suspend
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 size={14} /> Activate
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => setConfirmDelete(u)}
                              aria-label={`Delete ${u.fullName}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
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

      <ConfirmDialog
        isOpen={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        loading={busy}
        title="Remove User Account?"
        confirmText="Remove User"
        message={`Are you sure you want to remove "${confirmDelete?.fullName}" from FoodBridge?`}
      />
    </DashboardLayout>
  );
}
