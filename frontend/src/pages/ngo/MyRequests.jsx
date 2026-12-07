import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Search } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, Pagination } from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/formatters';

export default function MyRequests({ mode = 'all' }) {
  const { user, requests, donations } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const pageSize = 6;

  const pageMeta = {
    all: {
      title: 'My Requests',
      subtitle: 'Track all food donation requests submitted by your NGO.',
    },
    approved: {
      title: 'Approved Donations',
      subtitle: 'Approved food pickups currently being coordinated.',
    },
    history: {
      title: 'Donation History',
      subtitle: 'Completed food deliveries and closed request archive.',
    },
  }[mode];

  const enriched = useMemo(() => {
    return requests
      .filter((r) => r.ngoId === user?.id)
      .map((r) => {
        const donation = donations.find((d) => d.id === r.donationId);
        return { ...r, donation };
      })
      .filter((item) => {
        if (mode === 'approved') return item.status === 'Approved';
        if (mode === 'history') {
          return (
            item.status === 'Rejected' ||
            item.donation?.status === 'Delivered' ||
            item.donation?.status === 'Cancelled'
          );
        }
        return true;
      })
      .filter((item) =>
        `${item.foodName} ${item.donorName}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
      .filter((item) =>
        statusFilter === 'All' ? true : item.status === statusFilter
      );
  }, [requests, donations, user?.id, mode, search, statusFilter]);

  const paginated = enriched.slice((page - 1) * pageSize, page * pageSize);

  return (
    <DashboardLayout title={pageMeta.title}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{pageMeta.title}</h1>
          <p className="page-subtitle">{pageMeta.subtitle}</p>
        </div>
        <Link to="/ngo/available-food" className="btn btn-primary">
          Browse Available Food
        </Link>
      </div>

      <div className="filter-bar">
        <div className="filter-search input-with-icon">
          <Search size={17} className="input-icon-left" />
          <input
            type="text"
            className="form-control has-left-icon"
            placeholder="Search by food item or donor..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        {mode === 'all' && (
          <select
            className="form-control filter-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Request Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        )}
      </div>

      {enriched.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={`No ${pageMeta.title} Found`}
          description="Browse available food listings to submit a donation request."
          action={
            <Link to="/ngo/available-food" className="btn btn-primary">
              Find Available Food
            </Link>
          }
        />
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Donation Information</th>
                  <th>Donor</th>
                  <th>Request Date</th>
                  <th>Request Status</th>
                  <th>Delivery Progress</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.foodName}</strong>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {item.quantityLabel}
                      </div>
                    </td>
                    <td>{item.donorName}</td>
                    <td>{formatDateTime(item.requestedAt)}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      <StatusBadge
                        status={item.donation?.status || item.status}
                      />
                    </td>
                    <td>
                      <Link
                        to={`/ngo/donations/${item.donationId}`}
                        className="btn btn-outline btn-sm"
                      >
                        View Food
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={page}
            totalItems={enriched.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      )}
    </DashboardLayout>
  );
}
