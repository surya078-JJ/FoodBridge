import api, { USE_MOCK_DATA } from './api';
import { initialRequests } from './mockData';
import { normalizeRequest } from './mappers';

let mockRequests = [...initialRequests];

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

const requestService = {
  async getRequests() {
    if (!USE_MOCK_DATA) {
      const { data } = await api.get('/requests', { params: { limit: 100 } });
      return (data?.requests || []).map(normalizeRequest);
    }
    await delay(240);
    return [...mockRequests].sort(
      (a, b) => new Date(b.requestedAt) - new Date(a.requestedAt)
    );
  },

  async createRequest({ donation, ngo, note = '' }) {
    if (!USE_MOCK_DATA) {
      const { data } = await api.post('/requests', {
        donationId: donation.id,
        note,
        notes: note,
      });
      return normalizeRequest(data?.request);
    }

    await delay(300);
    const duplicate = mockRequests.some(
      (r) =>
        r.donationId === donation.id &&
        r.ngoId === ngo.id &&
        r.status !== 'Rejected' &&
        r.status !== 'Cancelled'
    );
    if (duplicate) {
      throw new Error('You have already requested this donation.');
    }

    const newReq = {
      id: `req-${Date.now()}`,
      donationId: donation.id,
      ngoId: ngo.id,
      ngoName: ngo.fullName,
      ngoAddress: ngo.address,
      ngoPhone: ngo.phone,
      donorId: donation.donorId,
      donorName: donation.donorName,
      foodName: donation.foodName,
      quantityLabel: `${donation.quantity} ${donation.unit}`,
      requestedAt: new Date().toISOString(),
      status: 'Pending',
      note: note.trim() || 'Requested for community food distribution.',
    };

    mockRequests = [newReq, ...mockRequests];
    return newReq;
  },

  async updateRequestStatus(requestId, status) {
    if (!USE_MOCK_DATA) {
      const endpoint =
        status === 'Approved'
          ? `/requests/${requestId}/approve`
          : `/requests/${requestId}/reject`;
      const { data } = await api.patch(endpoint, { status });
      return normalizeRequest(data?.request);
    }

    await delay(260);
    let updated = null;
    mockRequests = mockRequests.map((r) => {
      if (r.id === requestId) {
        updated = { ...r, status };
        return updated;
      }
      return r;
    });
    if (!updated) throw new Error('Request not found.');
    return updated;
  },
};

export default requestService;
