import api, { USE_MOCK_DATA, setAuthToken } from './api';
import { initialUsers } from './mockData';
import { normalizeUser, toBackendRole } from './mappers';

let mockUsers = [...initialUsers];

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

const sanitizeUser = (user) => {
  if (!user) return null;
  const { password: _removed, ...safeUser } = user;
  return safeUser;
};

const authService = {
  async login({ email, password }) {
    if (!USE_MOCK_DATA) {
      const { data } = await api.post('/auth/login', { email, password });
      if (data?.token) setAuthToken(data.token);
      return {
        user: normalizeUser(data?.user),
        token: data?.token,
      };
    }

    await delay(350);
    const normalizedEmail = email.trim().toLowerCase();
    const found = mockUsers.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );

    if (!found || found.password !== password) {
      throw new Error('Invalid email or password. Please check your credentials.');
    }

    if (found.status === 'Suspended') {
      throw new Error('Your account is currently suspended. Contact the FoodBridge Admin.');
    }

    const token = `mock-jwt-${found.id}-${Date.now()}`;
    setAuthToken(token);
    return {
      user: sanitizeUser(found),
      token,
    };
  },

  async register(payload) {
    if (!USE_MOCK_DATA) {
      const requestBody = {
        name: payload.fullName?.trim(),
        fullName: payload.fullName?.trim(),
        email: payload.email?.trim(),
        phone: payload.phone?.trim(),
        password: payload.password,
        confirmPassword: payload.confirmPassword ?? payload.password,
        address: payload.address?.trim(),
        role: toBackendRole(payload.role),
      };
      const { data } = await api.post('/auth/register', requestBody);
      if (data?.token) setAuthToken(data.token);
      return {
        user: normalizeUser(data?.user),
        token: data?.token,
      };
    }

    await delay(400);
    const normalizedEmail = payload.email.trim().toLowerCase();
    const exists = mockUsers.some(
      (u) => u.email.toLowerCase() === normalizedEmail
    );
    if (exists) {
      throw new Error('An account with this email address already exists.');
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: normalizedEmail,
      phone: payload.phone.trim(),
      password: payload.password,
      address: payload.address.trim(),
      role: payload.role,
      status: 'Active',
      joinedAt: new Date().toISOString(),
    };

    mockUsers = [newUser, ...mockUsers];
    const token = `mock-jwt-${newUser.id}-${Date.now()}`;
    setAuthToken(token);

    return {
      user: sanitizeUser(newUser),
      token,
    };
  },

  async getCurrentUser() {
    if (USE_MOCK_DATA) return null;
    const { data } = await api.get('/auth/me');
    return normalizeUser(data?.user);
  },

  async logout() {
    if (!USE_MOCK_DATA) {
      try {
        await api.post('/auth/logout');
      } catch {
        // Ignore server logout error on client clear
      }
    }
    setAuthToken(null);
    return true;
  },

  async updateProfile(userId, updates) {
    if (!USE_MOCK_DATA) {
      const { data } = await api.put('/auth/profile', {
        name: updates.fullName?.trim(),
        fullName: updates.fullName?.trim(),
        phone: updates.phone?.trim(),
        address: updates.address?.trim(),
      });
      return normalizeUser(data?.user);
    }

    await delay(300);
    let updatedUser = null;
    mockUsers = mockUsers.map((u) => {
      if (u.id === userId) {
        updatedUser = { ...u, ...updates };
        return updatedUser;
      }
      return u;
    });

    if (!updatedUser) {
      throw new Error('User record not found.');
    }
    return sanitizeUser(updatedUser);
  },

  async getAllUsers() {
    if (!USE_MOCK_DATA) {
      const { data } = await api.get('/users', { params: { limit: 100 } });
      return (data?.users || []).map(normalizeUser);
    }
    await delay(250);
    return mockUsers.map(sanitizeUser);
  },

  async getActiveVolunteers() {
    if (!USE_MOCK_DATA) {
      const { data } = await api.get('/tasks/volunteers');
      return (data?.volunteers || []).map((v) =>
        normalizeUser({ ...v, role: 'volunteer', accountStatus: 'active' })
      );
    }
    return mockUsers
      .filter((u) => u.role === 'Volunteer' && u.status === 'Active')
      .map(sanitizeUser);
  },

  async updateUserStatus(userId, status) {
    if (!USE_MOCK_DATA) {
      const accountStatus = status === 'Active' ? 'active' : 'inactive';
      const { data } = await api.patch(`/users/${userId}/status`, {
        accountStatus,
        status,
      });
      return normalizeUser(data?.user);
    }
    await delay(250);
    let updated = null;
    mockUsers = mockUsers.map((u) => {
      if (u.id === userId) {
        updated = { ...u, status };
        return updated;
      }
      return u;
    });
    if (!updated) throw new Error('User not found.');
    return sanitizeUser(updated);
  },

  async deleteUser(userId) {
    if (!USE_MOCK_DATA) {
      const { data } = await api.delete(`/users/${userId}`);
      return data;
    }
    await delay(250);
    mockUsers = mockUsers.filter((u) => u.id !== userId);
    return { deleted: true, id: userId };
  },
};

export default authService;
