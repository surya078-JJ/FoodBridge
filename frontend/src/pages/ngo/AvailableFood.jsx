import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, Utensils } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import DonationCard from '../../components/DonationCard';
import Modal from '../../components/Modal';
import {
  EmptyState,
  FoodSafetyBanner,
  Pagination,
  SkeletonGrid,
} from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { FOOD_CATEGORIES } from '../../services/mockData';
import { isDeadlineExpired } from '../../utils/formatters';

export default function AvailableFood() {
  const { donations, dataLoading, requestDonation } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [locationQuery, setLocationQuery] = useState('');
  const [page, setPage] = useState(1);

  const [requestTarget, setRequestTarget] = useState(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const pageSize = 6;

  const filtered = useMemo(() => {
    return donations
      .filter(
        (d) =>
          d.status === 'Available' && !isDeadlineExpired(d.collectionDeadline)
      )
      .filter((d) =>
        d.foodName.toLowerCase().includes(search.trim().toLowerCase())
      )
      .filter((d) => (category === 'All' ? true : d.category === category))
      .filter((d) =>
        d.pickupAddress
          .toLowerCase()
          .includes(locationQuery.trim().toLowerCase())
      );
  }, [donations, search, category, locationQuery]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    if (!requestTarget) return;
    setSubmitting(true);
    try {
      await requestDonation(requestTarget, note);
      setRequestTarget(null);
      setNote('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Available Food">
      <div className="page-header">
        <div>
          <h1 className="page-title">Available Food Donations</h1>
          <p className="page-subtitle">
            Search and filter active surplus donations near your shelter.
          </p>
        </div>
      </div>

      <FoodSafetyBanner />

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
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Categories</option>
          {FOOD_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <div className="filter-select input-with-icon" style={{ flex: '1 1 200px' }}>
          <MapPin size={17} className="input-icon-left" />
          <input
            type="text"
            className="form-control has-left-icon"
            placeholder="Filter by location..."
            value={locationQuery}
            onChange={(e) => {
              setLocationQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {dataLoading ? (
        <SkeletonGrid count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Utensils}
          title="No Matching Food Donations"
          description="Try adjusting your food name, category, or location filters."
        />
      ) : (
        <>
          <div className="grid-3">
            {paginated.map((donation) => (
              <DonationCard
                key={donation.id}
                donation={donation}
                showPrepTime
                actions={
                  <>
                    <Link
                      to={`/ngo/donations/${donation.id}`}
                      className="btn btn-outline btn-sm"
                      style={{ flex: 1 }}
                    >
                      View Details
                    </Link>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => {
                        setRequestTarget(donation);
                        setNote('');
                      }}
                    >
                      Request Donation
                    </button>
                  </>
                }
              />
            ))}
          </div>

          <div style={{ marginTop: '1.25rem' }} className="table-card">
            <Pagination
              currentPage={page}
              totalItems={filtered.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </>
      )}

      <Modal
        isOpen={Boolean(requestTarget)}
        onClose={() => setRequestTarget(null)}
        title={`Request: ${requestTarget?.foodName || ''}`}
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setRequestTarget(null)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="ngo-request-form"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Confirm Request'}
            </button>
          </>
        }
      >
        <form id="ngo-request-form" onSubmit={handleRequestSubmit}>
          <p
            style={{
              fontSize: '0.92rem',
              color: 'var(--color-text-secondary)',
              marginBottom: '1rem',
            }}
          >
            You are requesting{' '}
            <strong>
              {requestTarget?.quantity} {requestTarget?.unit}
            </strong>{' '}
            from <strong>{requestTarget?.donorName}</strong>.
          </p>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="req-note">
              Distribution Note (Optional)
            </label>
            <textarea
              id="req-note"
              className="form-control"
              placeholder="e.g., Meals will be served at our evening shelter kitchen."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
