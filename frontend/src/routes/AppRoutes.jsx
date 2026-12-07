import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';

import DonorDashboard from '../pages/donor/DonorDashboard';
import AddDonation from '../pages/donor/AddDonation';
import MyDonations from '../pages/donor/MyDonations';
import DonationRequests from '../pages/donor/DonationRequests';

import NGODashboard from '../pages/ngo/NGODashboard';
import AvailableFood from '../pages/ngo/AvailableFood';
import DonationDetails from '../pages/ngo/DonationDetails';
import MyRequests from '../pages/ngo/MyRequests';

import VolunteerDashboard from '../pages/volunteer/VolunteerDashboard';
import AssignedTasks from '../pages/volunteer/AssignedTasks';
import MyDeliveries from '../pages/volunteer/MyDeliveries';

import AdminDashboard from '../pages/admin/AdminDashboard';
import ManageUsers from '../pages/admin/ManageUsers';
import ManageDonations from '../pages/admin/ManageDonations';
import ManageRequests from '../pages/admin/ManageRequests';
import Reports from '../pages/admin/Reports';

import Profile from '../pages/common/Profile';
import NotFound from '../pages/common/NotFound';
import { useAuth } from '../context/AuthContext';
import { getRoleDashboardPath } from '../utils/formatters';

function PublicOnlyAuthRoute({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated) {
    return <Navigate to={getRoleDashboardPath(user.role)} replace />;
  }
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route
        path="/login"
        element={
          <PublicOnlyAuthRoute>
            <Login />
          </PublicOnlyAuthRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyAuthRoute>
            <Register />
          </PublicOnlyAuthRoute>
        }
      />

      {/* Shared Authenticated Profile */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* Donor Routes */}
      <Route
        path="/donor/dashboard"
        element={
          <ProtectedRoute allowedRoles={['Food Donor']}>
            <DonorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/add-donation"
        element={
          <ProtectedRoute allowedRoles={['Food Donor']}>
            <AddDonation />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/my-donations"
        element={
          <ProtectedRoute allowedRoles={['Food Donor']}>
            <MyDonations key="donor-active" historyOnly={false} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/requests"
        element={
          <ProtectedRoute allowedRoles={['Food Donor']}>
            <DonationRequests />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/history"
        element={
          <ProtectedRoute allowedRoles={['Food Donor']}>
            <MyDonations key="donor-history" historyOnly />
          </ProtectedRoute>
        }
      />

      {/* NGO Routes */}
      <Route
        path="/ngo/dashboard"
        element={
          <ProtectedRoute allowedRoles={['NGO']}>
            <NGODashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ngo/available-food"
        element={
          <ProtectedRoute allowedRoles={['NGO']}>
            <AvailableFood />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ngo/donations/:id"
        element={
          <ProtectedRoute allowedRoles={['NGO']}>
            <DonationDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ngo/my-requests"
        element={
          <ProtectedRoute allowedRoles={['NGO']}>
            <MyRequests key="ngo-all" mode="all" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ngo/approved-donations"
        element={
          <ProtectedRoute allowedRoles={['NGO']}>
            <MyRequests key="ngo-approved" mode="approved" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ngo/history"
        element={
          <ProtectedRoute allowedRoles={['NGO']}>
            <MyRequests key="ngo-history" mode="history" />
          </ProtectedRoute>
        }
      />

      {/* Volunteer Routes */}
      <Route
        path="/volunteer/dashboard"
        element={
          <ProtectedRoute allowedRoles={['Volunteer']}>
            <VolunteerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/volunteer/assigned-tasks"
        element={
          <ProtectedRoute allowedRoles={['Volunteer']}>
            <AssignedTasks />
          </ProtectedRoute>
        }
      />
      <Route
        path="/volunteer/my-deliveries"
        element={
          <ProtectedRoute allowedRoles={['Volunteer']}>
            <MyDeliveries key="vol-deliveries" completedOnly={false} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/volunteer/completed-tasks"
        element={
          <ProtectedRoute allowedRoles={['Volunteer']}>
            <MyDeliveries key="vol-completed" completedOnly />
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <ManageUsers key="admin-users" roleFilterDefault="All" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/donors"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <ManageUsers key="admin-donors" roleFilterDefault="Food Donor" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/ngos"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <ManageUsers key="admin-ngos" roleFilterDefault="NGO" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/volunteers"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <ManageUsers key="admin-volunteers" roleFilterDefault="Volunteer" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/donations"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <ManageDonations />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/requests"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <ManageRequests />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <Reports />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
