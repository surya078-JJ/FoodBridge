import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function ToastContainer() {
  const { toasts, removeToast } = useAuth();

  if (toasts.length === 0) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'error':
        return <XCircle size={18} color="#dc2626" />;
      case 'warning':
        return <AlertTriangle size={18} color="#ea580c" />;
      case 'info':
        return <Info size={18} color="#2563eb" />;
      default:
        return <CheckCircle2 size={18} color="#166534" />;
    }
  };

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item toast-${toast.type}`}>
          <span style={{ marginTop: 2 }}>{getIcon(toast.type)}</span>
          <div style={{ flex: 1, fontSize: '0.88rem', fontWeight: 500 }}>
            {toast.message}
          </div>
          <button
            type="button"
            className="btn-ghost"
            style={{ border: 'none', padding: 2, borderRadius: 4 }}
            onClick={() => removeToast(toast.id)}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{Icon && <Icon size={26} />}</div>
      <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>{title}</h3>
      <p
        style={{
          color: 'var(--color-text-secondary)',
          fontSize: '0.92rem',
          maxWidth: 420,
          margin: '0 auto 1.15rem',
        }}
      >
        {description}
      </p>
      {action}
    </div>
  );
}

export function SkeletonGrid({ count = 3 }) {
  return (
    <div className="grid-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="skeleton" style={{ height: 180, borderRadius: 0 }} />
          <div style={{ padding: '1.25rem' }}>
            <div className="skeleton" style={{ height: 20, width: '75%', marginBottom: 10 }} />
            <div className="skeleton" style={{ height: 14, width: '100%', marginBottom: 8 }} />
            <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 16 }} />
            <div className="skeleton" style={{ height: 36, width: '100%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize = 6,
  onPageChange,
}) {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalPages <= 1) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="pagination-bar">
      <span>
        Showing <strong>{start}</strong>–<strong>{end}</strong> of{' '}
        <strong>{totalItems}</strong> items
      </span>
      <div className="pagination-controls">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <ChevronLeft size={15} /> Prev
        </button>
        {Array.from({ length: totalPages }).map((_, idx) => {
          const page = idx + 1;
          return (
            <button
              key={page}
              type="button"
              className={`btn btn-sm ${
                page === currentPage ? 'btn-primary' : 'btn-outline'
              }`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          );
        })}
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

export function FoodSafetyBanner() {
  return (
    <div className="alert alert-warning" role="note">
      <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
      <div>
        <strong>Food Safety Advisory:</strong> Only publish or collect food that
        is freshly prepared, unspoiled, hygienically sealed, and within safe
        consumption temperature and collection deadlines.
      </div>
    </div>
  );
}

export function SimpleBarChart({ title, subtitle, data = [] }) {
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="card">
      <div style={{ marginBottom: '0.5rem' }}>
        <h3 style={{ fontSize: '1.05rem' }}>{title}</h3>
        {subtitle && (
          <p style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)' }}>
            {subtitle}
          </p>
        )}
      </div>
      <div className="bar-chart">
        {data.map((item) => {
          const pct = Math.max(8, Math.round((item.value / maxVal) * 100));
          return (
            <div key={item.label} className="bar-col">
              <span className="bar-value">{item.value}</span>
              <div className="bar-fill-track">
                <div
                  className="bar-fill"
                  style={{
                    height: `${pct}%`,
                    background: item.color || undefined,
                  }}
                />
              </div>
              <span className="bar-label">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
