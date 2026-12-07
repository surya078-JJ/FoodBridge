import { useMemo, useState } from 'react';
import { CheckCircle2, Search, Truck } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, Pagination } from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/formatters';

export default function MyDeliveries({ completedOnly = false }) {
  const { user, tasks, advanceVolunteerTask } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const pageSize = 6;

  const filtered = useMemo(() => {
    return tasks
      .filter((t) => !t.volunteerId || t.volunteerId === user?.id)
      .filter((t) =>
        completedOnly
          ? t.status === 'Delivered'
          : t.status === 'Collected' || t.status === 'Delivered'
      )
      .filter((t) =>
        `${t.foodName} ${t.donorName} ${t.ngoName}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
      .filter((t) =>
        statusFilter === 'All' ? true : t.status === statusFilter
      );
  }, [tasks, user?.id, completedOnly, search, statusFilter]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <DashboardLayout
      title={completedOnly ? 'Completed Tasks' : 'My Deliveries'}
    >
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {completedOnly ? 'Completed Delivery Tasks' : 'My Deliveries'}
          </h1>
          <p className="page-subtitle">
            {completedOnly
              ? 'Archive of all food deliveries successfully handed over to NGOs.'
              : 'Track collected food in transit and completed deliveries.'}
          </p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-search input-with-icon">
          <Search size={17} className="input-icon-left" />
          <input
            type="text"
            className="form-control has-left-icon"
            placeholder="Search by food, donor, or NGO..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {!completedOnly && (
          <select
            className="form-control filter-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Delivery Statuses</option>
            <option value="Collected">Collected (In Transit)</option>
            <option value="Delivered">Delivered</option>
          </select>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Truck}
          title={
            completedOnly ? 'No Completed Deliveries Yet' : 'No Deliveries Found'
          }
          description="Accepted and collected food pickups will appear here."
        />
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Food Item</th>
                  <th>Pickup (Donor)</th>
                  <th>Drop-off (NGO)</th>
                  <th>Updated</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <strong>{task.foodName}</strong>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {task.quantityLabel}
                      </div>
                    </td>
                    <td>
                      <div>{task.donorName}</div>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {task.pickupAddress}
                      </div>
                    </td>
                    <td>
                      <div>{task.ngoName}</div>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {task.ngoDeliveryAddress}
                      </div>
                    </td>
                    <td>{formatDateTime(task.updatedAt)}</td>
                    <td>
                      <StatusBadge status={task.status} />
                    </td>
                    <td>
                      {task.status === 'Collected' ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            advanceVolunteerTask(task, 'Delivered')
                          }
                        >
                          <CheckCircle2 size={14} /> Mark Delivered
                        </button>
                      ) : (
                        <span
                          style={{
                            fontSize: '0.82rem',
                            color: 'var(--color-primary)',
                            fontWeight: 600,
                          }}
                        >
                          Completed
                        </span>
                      )}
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
    </DashboardLayout>
  );
}
