const itemModel = require('../models/item.model');

// PATCH /api/items/:id/status
// body: { status: 'open' | 'matched' | 'returned' }
async function updateItemStatus(req, res) {
  try {
    const { status } = req.body;
    const allowed = ['open', 'matched', 'returned'];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be open, matched or returned.',
      });
    }

    const item = await itemModel.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    // Only the person who reported the item, or an admin, can change its status
    const isOwner = String(item.reportedBy) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only the person who reported this item can change its status.',
      });
    }

    // Map the proposal's three states onto the existing fields
    if (status === 'open') {
      item.status = 'active';
      item.matched = false;
      item.returnedAt = null;
    } else if (status === 'matched') {
      item.status = 'active';
      item.matched = true;
      item.returnedAt = null;
    } else {
      item.status = 'resolved';
      item.returnedAt = new Date();
    }

    await item.save();
    res.json({ success: true, message: `Item marked as ${status}.`, item });
  } catch (err) {
    console.error('❌ Update status error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Server error while updating status.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
}

module.exports = { updateItemStatus };