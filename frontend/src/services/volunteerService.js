import api, { USE_MOCK_DATA } from './api';
import { initialTasks } from './mockData';
import { normalizeTask } from './mappers';

let mockTasks = [...initialTasks];

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

const volunteerService = {
  async getTasks() {
    if (!USE_MOCK_DATA) {
      const { data } = await api.get('/volunteer/tasks', {
        params: { limit: 100 },
      });
      return (data?.tasks || []).map(normalizeTask);
    }
    await delay(240);
    return [...mockTasks].sort(
      (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
    );
  },

  async createTaskFromApproval({ donation, request, volunteer }) {
    if (!USE_MOCK_DATA) {
      const payload = {
        donationId: donation.id || request.donationId,
      };
      if (volunteer?.id) {
        payload.volunteerId = volunteer.id;
      }
      const { data } = await api.post('/volunteer/tasks', payload);
      return normalizeTask(data?.task);
    }

    await delay(200);
    const exists = mockTasks.some(
      (t) => t.donationId === donation.id && t.requestId === request.id
    );
    if (exists) return mockTasks.find((t) => t.donationId === donation.id);

    const newTask = {
      id: `tsk-${Date.now()}`,
      donationId: donation.id,
      requestId: request.id,
      volunteerId: volunteer?.id || 'usr-vol-1',
      volunteerName: volunteer?.fullName || 'Arjun Mehta',
      foodName: donation.foodName,
      quantityLabel: `${donation.quantity} ${donation.unit}`,
      category: donation.category,
      donorName: donation.donorName,
      pickupAddress: donation.pickupAddress,
      donorPhone: donation.contactNumber,
      ngoName: request.ngoName,
      ngoDeliveryAddress: request.ngoAddress,
      ngoPhone: request.ngoPhone,
      collectionDeadline: donation.collectionDeadline,
      accepted: false,
      status: 'Assigned',
      updatedAt: new Date().toISOString(),
    };

    mockTasks = [newTask, ...mockTasks];
    return newTask;
  },

  async acceptTask(taskId) {
    if (!USE_MOCK_DATA) {
      const { data } = await api.patch(`/volunteer/tasks/${taskId}/accept`);
      return normalizeTask(data?.task);
    }

    await delay(250);
    let updated = null;
    mockTasks = mockTasks.map((t) => {
      if (t.id === taskId) {
        updated = { ...t, accepted: true, updatedAt: new Date().toISOString() };
        return updated;
      }
      return t;
    });
    if (!updated) throw new Error('Task not found.');
    return updated;
  },

  async updateTaskStatus(taskId, status) {
    if (!USE_MOCK_DATA) {
      const action = status === 'Collected' ? 'collect' : 'deliver';
      const { data } = await api.patch(`/volunteer/tasks/${taskId}/${action}`);
      return normalizeTask(data?.task);
    }

    await delay(260);
    let updated = null;
    mockTasks = mockTasks.map((t) => {
      if (t.id === taskId) {
        updated = {
          ...t,
          accepted: true,
          status,
          updatedAt: new Date().toISOString(),
        };
        return updated;
      }
      return t;
    });
    if (!updated) throw new Error('Task not found.');
    return updated;
  },
};

export default volunteerService;
