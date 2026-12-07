const { Notification } = require('../models/Notification');

/**
 * Create one or more in-app notifications without failing the primary workflow if logging warns.
 */
const createNotification = async ({ userId, title, message, type = 'general' }) => {
  if (!userId) return null;
  return Notification.create({ userId, title, message, type });
};

const createBulkNotifications = async (notifications) => {
  const valid = (notifications || []).filter((n) => n && n.userId);
  if (valid.length === 0) return [];
  return Notification.insertMany(valid);
};

module.exports = {
  createNotification,
  createBulkNotifications,
};
