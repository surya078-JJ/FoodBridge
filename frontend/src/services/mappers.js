import { API_BASE_URL } from './api';
import { getFoodImageByCategory } from '../assets/foodImages';

const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

const ROLE_TO_FRONTEND = {
  donor: 'Food Donor',
  ngo: 'NGO',
  volunteer: 'Volunteer',
  admin: 'Admin',
};

const ROLE_TO_BACKEND = {
  'Food Donor': 'donor',
  donor: 'donor',
  NGO: 'ngo',
  ngo: 'ngo',
  Volunteer: 'volunteer',
  volunteer: 'volunteer',
  Admin: 'admin',
  admin: 'admin',
};

export const toBackendRole = (role) => ROLE_TO_BACKEND[role] || role;

export const normalizeUser = (u) => {
  if (!u) return null;
  const id = u.id || u._id;
  const rawRole = u.role;
  const role = ROLE_TO_FRONTEND[rawRole] || rawRole;
  const rawStatus = u.status || u.accountStatus || 'active';
  const status =
    rawStatus === 'active' || rawStatus === 'Active' ? 'Active' : 'Suspended';

  return {
    ...u,
    id,
    fullName: u.fullName || u.name || '',
    role,
    status,
    joinedAt: u.joinedAt || u.createdAt,
  };
};

const resolveImage = (image, category) => {
  if (!image) return getFoodImageByCategory(category);
  if (image.startsWith('/uploads/')) {
    return `${BACKEND_ORIGIN}${image}`;
  }
  return image;
};

export const normalizeDonation = (d) => {
  if (!d) return null;
  const id = d.id || d._id;
  const donorObj =
    d.donorId && typeof d.donorId === 'object' ? d.donorId : null;
  const donorId = donorObj ? donorObj._id || donorObj.id : d.donorId;
  const donorName =
    d.donorName || donorObj?.name || donorObj?.fullName || 'Food Donor';

  return {
    ...d,
    id,
    donorId,
    donorName,
    image: resolveImage(d.image, d.category),
    preparedAt: d.preparedAt || d.preparationTime,
  };
};

export const normalizeRequest = (r) => {
  if (!r) return null;
  const id = r.id || r._id;
  const donationObj =
    r.donationId && typeof r.donationId === 'object' ? r.donationId : null;
  const ngoObj = r.ngoId && typeof r.ngoId === 'object' ? r.ngoId : null;
  const donorObj =
    donationObj?.donorId && typeof donationObj.donorId === 'object'
      ? donationObj.donorId
      : null;

  const donationId = donationObj
    ? donationObj._id || donationObj.id
    : r.donationId;
  const ngoId = ngoObj ? ngoObj._id || ngoObj.id : r.ngoId;
  const donorId =
    r.donorId || (donorObj ? donorObj._id || donorObj.id : donationObj?.donorId);

  const quantityLabel =
    r.quantityLabel ||
    (donationObj
      ? `${donationObj.quantity} ${donationObj.unit}`
      : '');

  return {
    ...r,
    id,
    donationId,
    ngoId,
    ngoName: r.ngoName || ngoObj?.name || ngoObj?.fullName || 'NGO',
    ngoAddress: r.ngoAddress || ngoObj?.address || '',
    ngoPhone: r.ngoPhone || ngoObj?.phone || '',
    donorId,
    donorName: r.donorName || donorObj?.name || donorObj?.fullName || 'Food Donor',
    foodName: r.foodName || donationObj?.foodName || '',
    quantityLabel,
    status: r.status || r.requestStatus || 'Pending',
    note: r.note !== undefined ? r.note : r.notes || '',
  };
};

export const normalizeTask = (t) => {
  if (!t) return null;
  const id = t.id || t._id;
  const donationObj =
    t.donationId && typeof t.donationId === 'object' ? t.donationId : null;
  const volunteerObj =
    t.volunteerId && typeof t.volunteerId === 'object' ? t.volunteerId : null;
  const ngoObj = t.ngoId && typeof t.ngoId === 'object' ? t.ngoId : null;
  const donorObj =
    donationObj?.donorId && typeof donationObj.donorId === 'object'
      ? donationObj.donorId
      : null;

  const status = t.status || t.taskStatus || 'Assigned';
  const donationId = donationObj
    ? donationObj._id || donationObj.id
    : t.donationId;
  const volunteerId = volunteerObj
    ? volunteerObj._id || volunteerObj.id
    : t.volunteerId;

  return {
    ...t,
    id,
    donationId,
    volunteerId,
    volunteerName:
      t.volunteerName || volunteerObj?.name || volunteerObj?.fullName || '',
    foodName: t.foodName || donationObj?.foodName || '',
    quantityLabel:
      t.quantityLabel ||
      (donationObj ? `${donationObj.quantity} ${donationObj.unit}` : ''),
    category: t.category || donationObj?.category || '',
    donorName: t.donorName || donorObj?.name || 'Food Donor',
    donorPhone: t.donorPhone || donorObj?.phone || donationObj?.contactNumber || '',
    pickupAddress: t.pickupAddress || donationObj?.pickupAddress || '',
    ngoName: t.ngoName || ngoObj?.name || ngoObj?.fullName || 'NGO',
    ngoDeliveryAddress:
      t.ngoDeliveryAddress || t.deliveryAddress || ngoObj?.address || '',
    ngoPhone: t.ngoPhone || ngoObj?.phone || '',
    collectionDeadline:
      t.collectionDeadline || donationObj?.collectionDeadline || null,
    accepted:
      t.accepted !== undefined
        ? t.accepted
        : ['Accepted', 'Collected', 'Delivered'].includes(status),
    status,
    updatedAt: t.updatedAt || t.deliveredAt || t.collectedAt || t.assignedAt,
  };
};

export const normalizeNotification = (n) => {
  if (!n) return null;
  const id = n.id || n._id;
  const created = n.createdAt ? new Date(n.createdAt) : null;
  const time =
    n.time ||
    (created && !Number.isNaN(created.getTime())
      ? created.toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'Just now');

  return {
    ...n,
    id,
    read: n.read !== undefined ? n.read : Boolean(n.isRead),
    time,
  };
};
