import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  CheckSquare,
  ClipboardList,
  HandHeart,
  History,
  LayoutDashboard,
  Leaf,
  LogOut,
  Package,
  PlusCircle,
  ShieldCheck,
  Truck,
  User,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_MENU_MAP = {
  'Food Donor': [
    { label: 'Dashboard', to: '/donor/dashboard', icon: LayoutDashboard },
    { label: 'Add Donation', to: '/donor/add-donation', icon: PlusCircle },
    { label: 'My Donations', to: '/donor/my-donations', icon: Package },
    { label: 'Donation Requests', to: '/donor/requests', icon: ClipboardList },
    { label: 'Donation History', to: '/donor/history', icon: History },
    { label: 'Profile', to: '/profile', icon: User },
  ],
  NGO: [
    { label: 'Dashboard', to: '/ngo/dashboard', icon: LayoutDashboard },
    { label: 'Available Food', to: '/ngo/available-food', icon: Utensils },
    { label: 'My Requests', to: '/ngo/my-requests', icon: ClipboardList },
    {
      label: 'Approved Donations',
      to: '/ngo/approved-donations',
      icon: CheckSquare,
    },
    { label: 'Donation History', to: '/ngo/history', icon: History },
    { label: 'Profile', to: '/profile', icon: User },
  ],
  Volunteer: [
    { label: 'Dashboard', to: '/volunteer/dashboard', icon: LayoutDashboard },
    {
      label: 'Assigned Tasks',
      to: '/volunteer/assigned-tasks',
      icon: ClipboardList,
    },
    { label: 'My Deliveries', to: '/volunteer/my-deliveries', icon: Truck },
    {
      label: 'Completed Tasks',
      to: '/volunteer/completed-tasks',
      icon: CheckSquare,
    },
    { label: 'Profile', to: '/profile', icon: User },
  ],
  Admin: [
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Users', to: '/admin/users', icon: Users },
    { label: 'Donors', to: '/admin/donors', icon: HandHeart },
    { label: 'NGOs', to: '/admin/ngos', icon: Building2 },
    { label: 'Volunteers', to: '/admin/volunteers', icon: Truck },
    { label: 'Donations', to: '/admin/donations', icon: Package },
    { label: 'Requests', to: '/admin/requests', icon: ClipboardList },
    { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
  ],
};

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const items = ROLE_MENU_MAP[user?.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <NavLink to="/" className="brand-logo" onClick={onClose}>
            <span className="brand-logo-mark">
              <Leaf size={19} />
            </span>
            <span>FoodBridge</span>
          </NavLink>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-role-pill">
          <ShieldCheck size={15} />
          <span>{user?.role} Portal</span>
        </div>

        <nav className="sidebar-nav" aria-label="Dashboard Navigation">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-link sidebar-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
