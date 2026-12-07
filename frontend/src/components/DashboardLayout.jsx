import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';

export default function DashboardLayout({ title, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { user, notifications, markAllNotificationsRead } = useAuth();

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="dashboard-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="sidebar-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{title}</h2>
            </div>
          </div>

          <div className="topbar-right">
            <div className="notification-wrapper">
              <button
                type="button"
                className="icon-bell-btn"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="bell-count-badge">{unreadCount}</span>
                )}
              </button>

              {notifOpen && (
                <div className="notification-dropdown">
                  <div className="notification-dropdown-header">
                    <span>Notifications ({unreadCount} unread)</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={markAllNotificationsRead}
                    >
                      <CheckCheck size={14} /> Mark read
                    </button>
                  </div>
                  <div className="notification-list">
                    {notifications.length === 0 ? (
                      <div
                        style={{
                          padding: '1.25rem',
                          textAlign: 'center',
                          fontSize: '0.85rem',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`notification-item ${n.read ? '' : 'unread'}`}
                        >
                          <div style={{ fontWeight: 600, marginBottom: 2 }}>
                            {n.title}
                          </div>
                          <div
                            style={{
                              color: 'var(--color-text-secondary)',
                              marginBottom: 4,
                            }}
                          >
                            {n.message}
                          </div>
                          <div
                            style={{
                              fontSize: '0.75rem',
                              color: 'var(--color-text-muted)',
                            }}
                          >
                            {n.time}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link to="/profile" className="user-chip" title="View & Edit Profile">
              <span className="user-avatar">{getInitials(user?.fullName)}</span>
              <div style={{ lineHeight: 1.2 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                  {user?.fullName}
                </div>
                <div
                  style={{
                    fontSize: '0.73rem',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  {user?.role}
                </div>
              </div>
            </Link>
          </div>
        </header>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
