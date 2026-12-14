const mongoose = require('mongoose');
const Notification = require('../models/notification.model');

// Helper for other code (matching, claims, ...):
//   const { createNotification } = require('./notification.controller');
//   await createNotification(userId, 'match', 'A possible match was found.', itemId);
// It never throws, so a failed notification cannot break the main action.
async function createNotification(userId, type, text, itemId = null) {
  try {
    if (!userId || !text) return null;
    return await Notification.create({
      user: userId,
      type,
      text,
      item: itemId,
    });
  } catch (err) {
    console.error('Create notification error:', err.message);
    return null;
  }
}

// GET /api/notifications  (newest first, with the unread count)
async function getMyNotifications(req, res) {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    const unread = await Notification.countDocuments({ user: req.user._id, read: false });

    res.json({ success: true, unread, notifications });
  } catch (err) {
    console.error('Get notifications error:', err);
    res.status(500).json({ success: false, message: 'Server error while loading notifications.' });
  }
}

// PATCH /api/notifications/read-all
async function markAllRead(req, res) {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    console.error('Mark all read error:', err);
    res.status(500).json({ success: false, message: 'Server error while updating notifications.' });
  }
}

// PATCH /api/notifications/:id/read
async function markRead(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid notification id.' });
    }

    // The user filter means nobody can touch another person's notification
    const notification = await Notification.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    res.json({ success: true, notification });
  } catch (err) {
    console.error('Mark read error:', err);
    res.status(500).json({ success: false, message: 'Server error while updating the notification.' });
  }
}

module.exports = { createNotification, getMyNotifications, markAllRead, markRead };