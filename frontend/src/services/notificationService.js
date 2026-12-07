import api, { USE_MOCK_DATA } from './api';
import { initialNotifications } from './mockData';
import { normalizeNotification } from './mappers';

const notificationService = {
  async getNotifications() {
    if (USE_MOCK_DATA) return [...initialNotifications];
    const { data } = await api.get('/notifications', { params: { limit: 50 } });
    return (data?.notifications || []).map(normalizeNotification);
  },

  async markAllRead() {
    if (USE_MOCK_DATA) return true;
    await api.patch('/notifications/read-all');
    return true;
  },
};

export default notificationService;
