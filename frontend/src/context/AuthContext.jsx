import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { USE_MOCK_DATA, getAuthToken, setAuthToken } from '../services/api';
import authService from '../services/authService';
import donationService from '../services/donationService';
import requestService from '../services/requestService';
import volunteerService from '../services/volunteerService';
import notificationService from '../services/notificationService';
import { initialNotifications } from '../services/mockData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState(
    USE_MOCK_DATA ? initialNotifications : []
  );
  const [dataLoading, setDataLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(
    !USE_MOCK_DATA && Boolean(getAuthToken())
  );
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushNotification = useCallback((title, message) => {
    setNotifications((prev) => [
      {
        id: `not-${Date.now()}`,
        title,
        message,
        time: 'Just now',
        read: false,
      },
      ...prev,
    ]);
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (!USE_MOCK_DATA && user) {
      try {
        await notificationService.markAllRead();
      } catch {
        // Non-blocking notification read sync
      }
    }
  }, [user]);

  const loadRoleScopedData = useCallback(async (activeUser) => {
    if (USE_MOCK_DATA) {
      const [donList, reqList, taskList, userList] = await Promise.all([
        donationService.getDonations(),
        requestService.getRequests(),
        volunteerService.getTasks(),
        authService.getAllUsers(),
      ]);
      setDonations(donList);
      setRequests(reqList);
      setTasks(taskList);
      setUsers(userList);
      return;
    }

    if (!activeUser) {
      const donList = await donationService.getDonations({}, null);
      setDonations(donList);
      setRequests([]);
      setTasks([]);
      setUsers([]);
      setNotifications([]);
      return;
    }

    const userLoader =
      activeUser.role === 'Admin'
        ? authService.getAllUsers()
        : ['Food Donor', 'NGO'].includes(activeUser.role)
          ? authService.getActiveVolunteers()
          : Promise.resolve([]);

    const [donList, reqList, taskList, userList, notifList] = await Promise.all([
      donationService.getDonations({}, activeUser),
      requestService.getRequests().catch(() => []),
      volunteerService.getTasks().catch(() => []),
      userLoader.catch(() => []),
      notificationService.getNotifications().catch(() => []),
    ]);

    setDonations(donList);
    setRequests(reqList);
    setTasks(taskList);
    setUsers(userList);
    setNotifications(notifList);
  }, []);

  const refreshAllData = useCallback(
    async (overrideUser = user) => {
      setDataLoading(true);
      try {
        await loadRoleScopedData(overrideUser);
      } catch (err) {
        addToast(err.message || 'Failed to load FoodBridge data.', 'error');
      } finally {
        setDataLoading(false);
      }
    },
    [user, loadRoleScopedData, addToast]
  );

  useEffect(() => {
    let mounted = true;
    const loadInitial = async () => {
      try {
        let activeUser = null;
        if (!USE_MOCK_DATA && getAuthToken()) {
          try {
            activeUser = await authService.getCurrentUser();
            if (mounted) setUser(activeUser);
          } catch {
            setAuthToken(null);
          }
        }
        if (!mounted) return;
        if (mounted) setAuthLoading(false);
        await loadRoleScopedData(activeUser);
      } catch (err) {
        if (mounted) {
          setAuthLoading(false);
          addToast(err.message || 'Failed to load FoodBridge data.', 'error');
        }
      } finally {
        if (mounted) {
          setAuthLoading(false);
          setDataLoading(false);
        }
      }
    };
    loadInitial();
    return () => {
      mounted = false;
    };
  }, [loadRoleScopedData, addToast]);

  const login = useCallback(
    async (credentials) => {
      const result = await authService.login(credentials);
      setUser(result.user);
      await loadRoleScopedData(result.user);
      addToast(`Welcome back, ${result.user.fullName}!`, 'success');
      return result.user;
    },
    [loadRoleScopedData, addToast]
  );

  const register = useCallback(
    async (payload) => {
      const result = await authService.register(payload);
      setUser(result.user);
      await loadRoleScopedData(result.user);
      if (USE_MOCK_DATA) {
        setUsers((prev) => [result.user, ...prev]);
        pushNotification(
          'Welcome to FoodBridge',
          `Account created as ${result.user.role}.`
        );
      }
      addToast('Account created successfully!', 'success');
      return result.user;
    },
    [loadRoleScopedData, addToast, pushNotification]
  );

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    await loadRoleScopedData(null);
    addToast('You have been logged out safely.', 'info');
  }, [loadRoleScopedData, addToast]);

  const updateProfile = useCallback(
    async (updates) => {
      if (!user) return null;
      const updated = await authService.updateProfile(user.id, updates);
      setUser(updated);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      addToast('Profile updated successfully.', 'success');
      return updated;
    },
    [user, addToast]
  );

  // Donation Actions
  const createDonation = useCallback(
    async (payload) => {
      if (!user) return null;
      const created = await donationService.createDonation(payload, user);
      setDonations((prev) => [created, ...prev]);
      if (USE_MOCK_DATA) {
        pushNotification(
          'New Donation Published',
          `${created.foodName} (${created.quantity} ${created.unit}) is now available.`
        );
      }
      addToast('Food donation published successfully!', 'success');
      return created;
    },
    [user, addToast, pushNotification]
  );

  const updateDonation = useCallback(
    async (id, updates) => {
      const updated = await donationService.updateDonation(id, updates);
      setDonations((prev) => prev.map((d) => (d.id === id ? updated : d)));
      addToast('Donation updated successfully.', 'success');
      return updated;
    },
    [addToast]
  );

  const cancelDonation = useCallback(
    async (id) => {
      const updated = await donationService.updateDonationStatus(
        id,
        'Cancelled'
      );
      setDonations((prev) => prev.map((d) => (d.id === id ? updated : d)));
      addToast('Donation marked as Cancelled.', 'warning');
      return updated;
    },
    [addToast]
  );

  const deleteDonation = useCallback(
    async (id) => {
      await donationService.deleteDonation(id);
      setDonations((prev) => prev.filter((d) => d.id !== id));
      setRequests((prev) => prev.filter((r) => r.donationId !== id));
      setTasks((prev) => prev.filter((t) => t.donationId !== id));
      addToast('Donation removed successfully.', 'info');
    },
    [addToast]
  );

  // Request Actions
  const requestDonation = useCallback(
    async (donation, note = '') => {
      if (!user) return null;
      const createdReq = await requestService.createRequest({
        donation,
        ngo: user,
        note,
      });

      if (USE_MOCK_DATA) {
        const updatedDon = await donationService.updateDonationStatus(
          donation.id,
          'Requested'
        );
        setRequests((prev) => [createdReq, ...prev]);
        setDonations((prev) =>
          prev.map((d) => (d.id === donation.id ? updatedDon : d))
        );
        pushNotification(
          'Donation Requested',
          `${user.fullName} requested ${donation.foodName}.`
        );
      } else {
        await loadRoleScopedData(user);
      }

      addToast('Donation request submitted!', 'success');
      return createdReq;
    },
    [user, loadRoleScopedData, addToast, pushNotification]
  );

  const handleRequestDecision = useCallback(
    async (request, decision, selectedVolunteerId = null) => {
      const updatedReq = await requestService.updateRequestStatus(
        request.id,
        decision
      );

      if (USE_MOCK_DATA) {
        setRequests((prev) =>
          prev.map((r) => (r.id === request.id ? updatedReq : r))
        );
        if (decision === 'Approved') {
          const updatedDon = await donationService.updateDonationStatus(
            request.donationId,
            'Approved'
          );
          setDonations((prev) =>
            prev.map((d) => (d.id === request.donationId ? updatedDon : d))
          );
          const activeVol =
            (selectedVolunteerId &&
              users.find((u) => u.id === selectedVolunteerId)) ||
            users.find((u) => u.role === 'Volunteer' && u.status === 'Active');
          const createdTask = await volunteerService.createTaskFromApproval({
            donation: updatedDon,
            request: updatedReq,
            volunteer: activeVol,
          });
          setTasks((prev) => [
            createdTask,
            ...prev.filter((t) => t.id !== createdTask.id),
          ]);
          pushNotification(
            'Request Approved & Volunteer Assigned',
            `${request.ngoName} approved for ${updatedDon.foodName}.`
          );
          addToast('Request approved & volunteer task created!', 'success');
        } else {
          const updatedDon = await donationService.updateDonationStatus(
            request.donationId,
            'Available'
          );
          setDonations((prev) =>
            prev.map((d) => (d.id === request.donationId ? updatedDon : d))
          );
          addToast('Request rejected. Donation is Available again.', 'warning');
        }
        return;
      }

      if (decision === 'Approved') {
        const activeVol =
          (selectedVolunteerId &&
            users.find((u) => u.id === selectedVolunteerId)) ||
          users.find((u) => u.role === 'Volunteer' && u.status === 'Active');
        try {
          await volunteerService.createTaskFromApproval({
            donation: { id: request.donationId },
            request: updatedReq,
            volunteer: activeVol,
          });
          addToast('Request approved & volunteer task assigned!', 'success');
        } catch (err) {
          addToast(
            `Request approved, but volunteer assignment needs attention: ${err.message}`,
            'warning'
          );
        }
      } else {
        addToast('Request rejected.', 'warning');
      }

      await loadRoleScopedData(user);
    },
    [user, users, loadRoleScopedData, addToast, pushNotification]
  );

  const assignVolunteerTask = useCallback(
    async (donationId, volunteerId) => {
      const selectedVol = users.find((u) => u.id === volunteerId);
      const donationObj = donations.find((d) => d.id === donationId) || {
        id: donationId,
      };
      const approvedReq = requests.find(
        (r) => r.donationId === donationId && r.status === 'Approved'
      ) || { donationId };

      const createdTask = await volunteerService.createTaskFromApproval({
        donation: donationObj,
        request: approvedReq,
        volunteer: selectedVol || { id: volunteerId },
      });

      if (USE_MOCK_DATA) {
        setTasks((prev) => [
          createdTask,
          ...prev.filter((t) => t.id !== createdTask.id),
        ]);
      } else {
        await loadRoleScopedData(user);
      }

      addToast(
        `Task assigned to ${createdTask?.volunteerName || selectedVol?.fullName || 'volunteer'}!`,
        'success'
      );
      return createdTask;
    },
    [user, users, donations, requests, loadRoleScopedData, addToast]
  );

  // Volunteer Actions
  const acceptVolunteerTask = useCallback(
    async (taskId) => {
      const updatedTask = await volunteerService.acceptTask(taskId);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updatedTask : t)));
      addToast('Pickup task accepted!', 'success');
      return updatedTask;
    },
    [addToast]
  );

  const advanceVolunteerTask = useCallback(
    async (task, nextStatus) => {
      const updatedTask = await volunteerService.updateTaskStatus(
        task.id,
        nextStatus
      );

      if (USE_MOCK_DATA) {
        setTasks((prev) => prev.map((t) => (t.id === task.id ? updatedTask : t)));
        const updatedDon = await donationService.updateDonationStatus(
          task.donationId,
          nextStatus
        );
        setDonations((prev) =>
          prev.map((d) => (d.id === task.donationId ? updatedDon : d))
        );
        pushNotification(
          `Food ${nextStatus}`,
          `${task.foodName} marked as ${nextStatus} by volunteer.`
        );
      } else {
        await loadRoleScopedData(user);
      }

      addToast(`Task marked as ${nextStatus}!`, 'success');
      return updatedTask;
    },
    [user, loadRoleScopedData, addToast, pushNotification]
  );

  // Admin User Management
  const toggleUserStatus = useCallback(
    async (targetUser) => {
      const nextStatus =
        targetUser.status === 'Active' ? 'Suspended' : 'Active';
      const updated = await authService.updateUserStatus(
        targetUser.id,
        nextStatus
      );
      setUsers((prev) => prev.map((u) => (u.id === targetUser.id ? updated : u)));
      addToast(
        `${targetUser.fullName} is now ${nextStatus}.`,
        nextStatus === 'Active' ? 'success' : 'warning'
      );
    },
    [addToast]
  );

  const removeUser = useCallback(
    async (userId) => {
      await authService.deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      addToast('User account removed.', 'info');
    },
    [addToast]
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      donations,
      requests,
      tasks,
      users,
      notifications,
      dataLoading,
      authLoading,
      toasts,
      addToast,
      removeToast,
      markAllNotificationsRead,
      refreshAllData,
      login,
      register,
      logout,
      updateProfile,
      createDonation,
      updateDonation,
      cancelDonation,
      deleteDonation,
      requestDonation,
      handleRequestDecision,
      assignVolunteerTask,
      acceptVolunteerTask,
      advanceVolunteerTask,
      toggleUserStatus,
      removeUser,
    }),
    [
      user,
      donations,
      requests,
      tasks,
      users,
      notifications,
      dataLoading,
      authLoading,
      toasts,
      addToast,
      removeToast,
      markAllNotificationsRead,
      refreshAllData,
      login,
      register,
      logout,
      updateProfile,
      createDonation,
      updateDonation,
      cancelDonation,
      deleteDonation,
      requestDonation,
      handleRequestDecision,
      assignVolunteerTask,
      acceptVolunteerTask,
      advanceVolunteerTask,
      toggleUserStatus,
      removeUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
