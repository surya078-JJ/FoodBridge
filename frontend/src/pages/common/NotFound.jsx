import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getRoleDashboardPath } from '../../utils/formatters';

export default function NotFound() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '2rem',
        backgroundColor: 'var(--color-bg)',
      }}
    >
      <div className="card" style={{ maxWidth: 460, textAlign: 'center', padding: '2.5rem' }}>
        <div className="empty-state-icon">
          <Compass size={28} />
        </div>
        <h1 style={{ fontSize: '2.5rem', color: 'var(--color-primary)', marginBottom: 6 }}>
          404
        </h1>
        <h2 style={{ fontSize: '1.25rem', marginBottom: 10 }}>Page Not Found</h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
          The page you are looking for does not exist or has been moved.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
          <Link to="/" className="btn btn-outline">
            <ArrowLeft size={16} /> Back Home
          </Link>
          {isAuthenticated && (
            <Link to={getRoleDashboardPath(user.role)} className="btn btn-primary">
              Go to Dashboard
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
