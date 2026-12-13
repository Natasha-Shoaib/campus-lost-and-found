const mongoose = require('mongoose');
const User = require('../models/user.model');
const Item = require('../models/item.model');
const Message = require('../models/message.model');

// GET /api/admin/stats
async function getStats(req, res) {
  try {
    const [
      totalUsers,
      blockedUsers,
      totalItems,
      lostItems,
      foundItems,
      openItems,
      matchedItems,
      returnedItems,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ blocked: true }),
      Item.countDocuments(),
      Item.countDocuments({ type: 'lost' }),
      Item.countDocuments({ type: 'found' }),
      Item.countDocuments({ status: 'active', matched: false }),
      Item.countDocuments({ status: 'active', matched: true }),
      Item.countDocuments({ status: 'resolved' }),
    ]);

    res.json({
      success: true,
      stats: {
        users: {
          total: totalUsers,
          blocked: blockedUsers,
          active: totalUsers - blockedUsers,
        },
        items: {
          total: totalItems,
          lost: lostItems,
          found: foundItems,
          open: openItems,
          matched: matchedItems,
          returned: returnedItems,
        },
      },
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ success: false, message: 'Server error while loading statistics.' });
  }
}

// GET /api/admin/items
async function getItems(req, res) {
  try {
    const items = await Item.find()
      .sort({ createdAt: -1 })
      .limit(200)
      .populate('reportedBy', 'name collegeId department');

    res.json({ success: true, items });
  } catch (err) {
    console.error('Admin get items error:', err);
    res.status(500).json({ success: false, message: 'Server error while loading items.' });
  }
}

// DELETE /api/admin/items/:id
async function deleteItem(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid item id.' });
    }

    const item = await Item.findByIdAndDelete(id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    // Remove the conversations that were about this item
    await Message.deleteMany({ item: id });

    res.json({ success: true, message: 'Item deleted.' });
  } catch (err) {
    console.error('Admin delete item error:', err);
    res.status(500).json({ success: false, message: 'Server error while deleting the item.' });
  }
}

// GET /api/admin/users
async function getUsers(req, res) {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    console.error('Admin get users error:', err);
    res.status(500).json({ success: false, message: 'Server error while loading users.' });
  }
}

// PATCH /api/admin/users/:id/block
// body: { blocked: true | false }
async function setBlocked(req, res) {
  try {
    const { id } = req.params;
    const { blocked } = req.body;

    if (!mongoose.isValidObjectId(id) || typeof blocked !== 'boolean') {
      return res.status(400).json({ success: false, message: 'A valid user id and blocked (true or false) are required.' });
    }

    if (String(req.user._id) === id) {
      return res.status(400).json({ success: false, message: 'You cannot block yourself.' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Admins cannot be blocked.' });
    }

    user.blocked = blocked;
    await user.save();

    res.json({
      success: true,
      message: blocked ? 'User blocked.' : 'User unblocked.',
      user: { _id: user._id, name: user.name, blocked: user.blocked },
    });
  } catch (err) {
    console.error('Admin block user error:', err);
    res.status(500).json({ success: false, message: 'Server error while updating the user.' });
  }
}

module.exports = { getStats, getItems, deleteItem, getUsers, setBlocked };