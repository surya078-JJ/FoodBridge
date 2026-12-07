import api, { USE_MOCK_DATA } from './api';
import { initialDonations } from './mockData';
import { getFoodImageByCategory } from '../assets/foodImages';
import { normalizeDonation } from './mappers';

let mockDonations = [...initialDonations];

const delay = (ms = 260) => new Promise((resolve) => setTimeout(resolve, ms));

const donationService = {
  async getDonations(filters = {}, currentUser = null) {
    if (!USE_MOCK_DATA) {
      if (currentUser?.role === 'Admin') {
        const { data } = await api.get('/admin/donations', {
          params: { limit: 100, ...filters },
        });
        return (data?.donations || []).map(normalizeDonation);
      }

      if (currentUser?.role === 'Food Donor') {
        const [mineRes, publicRes] = await Promise.all([
          api.get('/donations/my-donations', { params: { limit: 100 } }),
          api.get('/donations', { params: { limit: 100, ...filters } }),
        ]);
        const mergedMap = new Map();
        for (const item of [
          ...(mineRes.data?.donations || []),
          ...(publicRes.data?.donations || []),
        ]) {
          const norm = normalizeDonation(item);
          if (norm) mergedMap.set(norm.id, norm);
        }
        return Array.from(mergedMap.values()).sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
      }

      const { data } = await api.get('/donations', {
        params: { limit: 100, ...filters },
      });
      return (data?.donations || []).map(normalizeDonation);
    }

    await delay(250);
    return [...mockDonations].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  },

  async getDonationById(id) {
    if (!USE_MOCK_DATA) {
      const { data } = await api.get(`/donations/${id}`);
      return normalizeDonation(data?.donation);
    }
    await delay(200);
    const found = mockDonations.find((d) => d.id === id);
    if (!found) throw new Error('Donation not found.');
    return found;
  },

  async createDonation(payload, donor) {
    if (!USE_MOCK_DATA) {
      const requestBody = {
        foodName: payload.foodName.trim(),
        category: payload.category,
        description: payload.description.trim(),
        quantity: Number(payload.quantity),
        unit: payload.unit,
        image: payload.image || '',
        preparationTime: new Date(payload.preparedAt).toISOString(),
        pickupAddress: payload.pickupAddress.trim(),
        collectionDeadline: new Date(payload.collectionDeadline).toISOString(),
        contactNumber: payload.contactNumber.trim(),
      };
      const { data } = await api.post('/donations', requestBody);
      return normalizeDonation(data?.donation);
    }

    await delay(320);
    const newDonation = {
      id: `don-${Date.now()}`,
      donorId: donor.id,
      donorName: donor.fullName,
      foodName: payload.foodName.trim(),
      category: payload.category,
      description: payload.description.trim(),
      quantity: Number(payload.quantity),
      unit: payload.unit,
      image: payload.image || getFoodImageByCategory(payload.category),
      preparedAt: new Date(payload.preparedAt).toISOString(),
      pickupAddress: payload.pickupAddress.trim(),
      collectionDeadline: new Date(payload.collectionDeadline).toISOString(),
      contactNumber: payload.contactNumber.trim(),
      status: 'Available',
      createdAt: new Date().toISOString(),
    };

    mockDonations = [newDonation, ...mockDonations];
    return newDonation;
  },

  async updateDonation(id, updates) {
    if (!USE_MOCK_DATA) {
      const body = { ...updates };
      if (body.preparedAt) {
        body.preparationTime = new Date(body.preparedAt).toISOString();
      }
      if (body.collectionDeadline) {
        body.collectionDeadline = new Date(body.collectionDeadline).toISOString();
      }
      const { data } = await api.put(`/donations/${id}`, body);
      return normalizeDonation(data?.donation);
    }

    await delay(280);
    let updated = null;
    mockDonations = mockDonations.map((d) => {
      if (d.id === id) {
        updated = {
          ...d,
          ...updates,
          quantity: updates.quantity !== undefined ? Number(updates.quantity) : d.quantity,
        };
        return updated;
      }
      return d;
    });
    if (!updated) throw new Error('Donation not found.');
    return updated;
  },

  async updateDonationStatus(id, status) {
    return this.updateDonation(id, { status });
  },

  async deleteDonation(id) {
    if (!USE_MOCK_DATA) {
      const { data } = await api.delete(`/donations/${id}`);
      return data;
    }

    await delay(260);
    mockDonations = mockDonations.filter((d) => d.id !== id);
    return { deleted: true, id };
  },
};

export default donationService;
