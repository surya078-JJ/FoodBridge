import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Leaf,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import DonationCard from '../components/DonationCard';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { SkeletonGrid } from '../components/UIComponents';
import { useAuth } from '../context/AuthContext';
import { HERO_FOOD_IMAGE } from '../assets/foodImages';
import { formatDateTime, isDeadlineExpired } from '../utils/formatters';

export default function Home() {
  const { donations, users, dataLoading, isAuthenticated, user } = useAuth();
  const [selectedDonation, setSelectedDonation] = useState(null);
  const navigate = useNavigate();

  const featuredDonations = donations
    .filter(
      (d) =>
        d.status === 'Available' && !isDeadlineExpired(d.collectionDeadline)
    )
    .slice(0, 3);

  const deliveredCount = donations.filter(
    (d) => d.status === 'Delivered'
  ).length;
  const ngoCount = users.filter((u) => u.role === 'NGO').length;

  const handleDonateClick = () => {
    if (isAuthenticated && user?.role === 'Food Donor') {
      navigate('/donor/add-donation');
    } else if (isAuthenticated) {
      navigate('/donor/dashboard');
    } else {
      navigate('/register', { state: { preferredRole: 'Food Donor' } });
    }
  };

  const handleFindFoodClick = () => {
    if (isAuthenticated && user?.role === 'NGO') {
      navigate('/ngo/available-food');
    } else {
      document
        .getElementById('available-food')
        ?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div>
      <Navbar />

      {/* Hero Section */}
      <section id="home" className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="hero-badge">
              <Sparkles size={15} /> Zero-Waste Surplus Food Network
            </span>
            <h1 className="hero-title">
              Don&apos;t Waste Food. <span>Share Hope.</span>
            </h1>
            <p className="hero-subtitle">
              Connect surplus food with people who need it. Make every meal
              count. FoodBridge unites restaurants, caterers, NGOs, and
              volunteers in real time.
            </p>

            <div className="hero-cta-group">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={handleDonateClick}
              >
                <HeartHandshake size={20} /> Donate Food
              </button>
              <button
                type="button"
                className="btn btn-outline btn-lg"
                onClick={handleFindFoodClick}
              >
                <UtensilsCrossed size={20} /> Find Food
              </button>
            </div>

            <div className="hero-trust-row">
              <span className="hero-trust-item">
                <CheckCircle2 size={17} color="#166534" /> Verified NGO Partners
              </span>
              <span className="hero-trust-item">
                <Clock size={17} color="#166534" /> Real-Time Collection Tracking
              </span>
              <span className="hero-trust-item">
                <ShieldCheck size={17} color="#166534" /> Food Safety Standards
              </span>
            </div>
          </div>

          <div className="hero-visual-card">
            <img
              src={HERO_FOOD_IMAGE}
              alt="Fresh surplus food packed for community sharing"
              className="hero-visual-img"
            />
            <div className="hero-floating-stat">
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  backgroundColor: 'var(--color-secondary)',
                  color: 'var(--color-primary)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <PackageCheck size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                  14,800+ Meals Saved
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                  Delivered safely across local shelters
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="stats-banner" aria-label="Impact Statistics">
        <div className="container grid-4">
          <div className="stat-box">
            <div className="stat-box-value">{1240 + donations.length}</div>
            <div className="stat-box-label">Total Donations</div>
          </div>
          <div className="stat-box">
            <div className="stat-box-value">6,450 kg</div>
            <div className="stat-box-label">Food Saved</div>
          </div>
          <div className="stat-box">
            <div className="stat-box-value">{48 + ngoCount}</div>
            <div className="stat-box-label">NGOs Connected</div>
          </div>
          <div className="stat-box">
            <div className="stat-box-value">{1180 + deliveredCount}</div>
            <div className="stat-box-label">Successful Deliveries</div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="section section-alt">
        <div className="container grid-2" style={{ alignItems: 'center' }}>
          <div>
            <span className="section-eyebrow">About FoodBridge</span>
            <h2 className="section-title">
              Turning Daily Food Surplus into Community Nourishment
            </h2>
            <p
              style={{
                color: 'var(--color-text-secondary)',
                marginBottom: '1rem',
              }}
            >
              Every day, tons of edible, freshly prepared food from weddings,
              restaurants, corporate cafeterias, and bakeries end up in
              landfills—while nearby shelters and underserved families struggle
              with food insecurity.
            </p>
            <p
              style={{
                color: 'var(--color-text-secondary)',
                marginBottom: '1.5rem',
              }}
            >
              FoodBridge eliminates the coordination gap. Donors publish surplus
              food in under a minute, verified NGOs claim meals before
              collection deadlines expire, and trained volunteers ensure swift,
              hygienic last-mile delivery.
            </p>
            <Link to="/register" className="btn btn-primary">
              Join the Movement <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="card">
              <Leaf size={28} color="#166534" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>
                Less Landfill Methane
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                Diverting edible surplus reduces carbon emissions and promotes
                sustainable cities.
              </p>
            </div>
            <div className="card">
              <Building2 size={28} color="#166534" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>
                Empowered NGOs
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                Shelters browse real-time availability by food type, quantity,
                and neighborhood.
              </p>
            </div>
            <div className="card">
              <Truck size={28} color="#166534" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>
                Rapid Dispatch
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                Volunteers track pickups from Assigned to Collected to Delivered
                with deadline safety.
              </p>
            </div>
            <div className="card">
              <ShieldCheck size={28} color="#166534" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>
                Full Transparency
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                Every donation carries clear preparation timestamps, safety
                guidelines, and status badges.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Simple 3-Step Workflow</span>
            <h2 className="section-title">How FoodBridge Works</h2>
            <p className="section-desc">
              A streamlined chain of custody ensures surplus food moves from
              kitchen to table safely and quickly.
            </p>
          </div>

          <div className="grid-3">
            <div className="card card-hover step-card">
              <div className="step-number">1</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.6rem' }}>
                Donor Posts Available Food
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.94rem' }}>
                Restaurants, event hosts, or individuals list food name,
                quantity, preparation time, pickup address, and collection
                deadline.
              </p>
            </div>

            <div className="card card-hover step-card">
              <div className="step-number">2</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.6rem' }}>
                NGO Requests Food
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.94rem' }}>
                Verified NGOs filter nearby available listings and submit a
                pickup request. Donors approve requests with one click.
              </p>
            </div>

            <div className="card card-hover step-card">
              <div className="step-number">3</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.6rem' }}>
                Volunteer Collects &amp; Delivers
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.94rem' }}>
                Assigned volunteers pick up the food from the donor and deliver
                it straight to the NGO shelter while updating live status.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Donations Section */}
      <section id="available-food" className="section section-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Live Surplus Listings</span>
            <h2 className="section-title">Featured Available Donations</h2>
            <p className="section-desc">
              Explore active food donations ready for NGO pickup right now.
            </p>
          </div>

          {dataLoading ? (
            <SkeletonGrid count={3} />
          ) : (
            <div className="grid-3">
              {featuredDonations.map((donation) => (
                <DonationCard
                  key={donation.id}
                  donation={donation}
                  showPrepTime
                  actions={
                    <>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => setSelectedDonation(donation)}
                      >
                        Quick View
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                        onClick={() =>
                          navigate(
                            isAuthenticated && user?.role === 'NGO'
                              ? `/ngo/donations/${donation.id}`
                              : '/login'
                          )
                        }
                      >
                        Request Food
                      </button>
                    </>
                  }
                />
              ))}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '2.25rem' }}>
            <Link
              to={
                isAuthenticated && user?.role === 'NGO'
                  ? '/ngo/available-food'
                  : '/register'
              }
              className="btn btn-secondary btn-lg"
            >
              {isAuthenticated && user?.role === 'NGO'
                ? 'Browse All Available Food'
                : 'Register as NGO to Claim Donations'}
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose FoodBridge Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Built for Impact</span>
            <h2 className="section-title">Why Choose FoodBridge?</h2>
            <p className="section-desc">
              Designed for speed, food hygiene accountability, and effortless
              collaboration across all four user roles.
            </p>
          </div>

          <div className="grid-4">
            <div className="card card-hover">
              <Clock size={26} color="#166534" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>
                Deadline Protection
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                Automatic expiry checks prevent volunteers from collecting
                past-deadline meals.
              </p>
            </div>
            <div className="card card-hover">
              <ShieldCheck size={26} color="#166534" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>
                Role-Based Portals
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                Dedicated dashboards tailored for Donors, NGOs, Volunteers, and
                Platform Admins.
              </p>
            </div>
            <div className="card card-hover">
              <PackageCheck size={26} color="#166534" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>
                Live Status Tracking
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                Clear color-coded status lifecycle from Available through
                Delivered.
              </p>
            </div>
            <div className="card card-hover">
              <HeartHandshake size={26} color="#166534" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>
                Zero-Cost Coordination
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                Helps NGOs reduce procurement costs and direct funds toward
                shelter care.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      {/* Featured Donation Quick View Modal */}
      <Modal
        isOpen={Boolean(selectedDonation)}
        onClose={() => setSelectedDonation(null)}
        title={selectedDonation?.foodName || 'Donation Details'}
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setSelectedDonation(null)}
            >
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const targetId = selectedDonation?.id;
                setSelectedDonation(null);
                navigate(
                  isAuthenticated && user?.role === 'NGO'
                    ? `/ngo/donations/${targetId}`
                    : '/login'
                );
              }}
            >
              {isAuthenticated && user?.role === 'NGO'
                ? 'Open Full Details'
                : 'Sign In as NGO to Request'}
            </button>
          </>
        }
      >
        {selectedDonation && (
          <div>
            <img
              src={selectedDonation.image}
              alt={selectedDonation.foodName}
              style={{
                width: '100%',
                height: 220,
                objectFit: 'cover',
                borderRadius: 12,
                marginBottom: '1rem',
              }}
            />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.75rem',
              }}
            >
              <span
                style={{
                  fontWeight: 600,
                  color: 'var(--color-primary)',
                  fontSize: '0.9rem',
                }}
              >
                {selectedDonation.category} • {selectedDonation.quantity}{' '}
                {selectedDonation.unit}
              </span>
              <StatusBadge status={selectedDonation.status} />
            </div>
            <p
              style={{
                color: 'var(--color-text-secondary)',
                marginBottom: '1rem',
                fontSize: '0.94rem',
              }}
            >
              {selectedDonation.description}
            </p>
            <div className="donation-meta-list" style={{ marginBottom: 0 }}>
              <div>
                <strong>Donor:</strong> {selectedDonation.donorName}
              </div>
              <div>
                <strong>Pickup Location:</strong>{' '}
                {selectedDonation.pickupAddress}
              </div>
              <div>
                <strong>Prepared At:</strong>{' '}
                {formatDateTime(selectedDonation.preparedAt)}
              </div>
              <div>
                <strong>Collection Deadline:</strong>{' '}
                {formatDateTime(selectedDonation.collectionDeadline)}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
