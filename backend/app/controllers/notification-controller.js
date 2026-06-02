const Notification = require('../models/notification-model');
const User = require('../models/user-model');

const notificationCltr = {};

// Get all unread notifications for a user
notificationCltr.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.userId,
      isRead: false
    })
      .populate('recipient', 'username email')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(notifications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to fetch notifications' });
  }
};

// Get all notifications (read + unread) for a user
notificationCltr.getAllNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.userId
    })
      .populate('recipient', 'username email')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(notifications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to fetch notifications' });
  }
};

// Get unread count
notificationCltr.getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.userId,
      isRead: false
    });

    res.json({ unreadCount: count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to fetch unread count' });
  }
};

// Mark notification as read
notificationCltr.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    
    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    if (String(notification.recipient) !== String(req.userId)) {
      return res.status(403).json({ error: 'Not allowed to update this notification' });
    }

    notification.isRead = true;
    await notification.save();

    res.json(notification);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to mark notification as read' });
  }
};

// Mark all notifications as read
notificationCltr.markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.userId, isRead: false },
      { $set: { isRead: true } }
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to mark notifications as read' });
  }
};

// Delete a notification
notificationCltr.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    
    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    if (String(notification.recipient) !== String(req.userId)) {
      return res.status(403).json({ error: 'Not allowed to delete this notification' });
    }

    await Notification.findByIdAndDelete(id);

    res.json({ message: 'Notification deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to delete notification' });
  }
};

// Create notification (internal helper)
notificationCltr.createNotification = async (recipientId, message, refId = null, refType = 'other') => {
  try {
    const notification = await Notification.create({
      message,
      recipient: recipientId,
      refId,
      refType,
      isRead: false
    });
    return notification;
  } catch (err) {
    console.error('Failed to create notification:', err);
    return null;
  }
};

module.exports = notificationCltr;
