const mongoose = require('mongoose');
const Message = require('../models/message.model');
const Item = require('../models/item.model');
const User = require('../models/user.model');
const { createNotification } = require('./notification.controller');

// POST /api/messages
// body: { itemId, text, receiverId (only needed when the poster is replying) }
async function sendMessage(req, res) {
  try {
    const { itemId, text, receiverId } = req.body;

    if (!mongoose.isValidObjectId(itemId) || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Item and message text are required.' });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const me = req.user._id;
    let receiver;

    if (item.reportedBy.equals(me)) {
      // The poster is replying, so we need to know who to reply to
      if (!mongoose.isValidObjectId(receiverId)) {
        return res.status(400).json({ success: false, message: 'receiverId is required when replying.' });
      }
      receiver = receiverId;
    } else {
      // Anyone else is writing to the person who posted the item
      receiver = item.reportedBy;
    }

    if (me.equals(receiver)) {
      return res.status(400).json({ success: false, message: 'You cannot message yourself.' });
    }

    const receiverExists = await User.exists({ _id: receiver });
    if (!receiverExists) {
      return res.status(404).json({ success: false, message: 'Receiver not found.' });
    }

    const message = await Message.create({
      sender: me,
      receiver,
      item: item._id,
      text: text.trim(),
    });

        await createNotification(
      receiver,
      'message',
      `${req.user.name} sent you a message about "${item.itemName}".`,
      item._id
    );
    
    res.status(201).json({ success: true, message });
  } catch (err) {
    console.error('Send message error:', err);
    res.status(500).json({ success: false, message: 'Server error while sending message.' });
  }
}

// GET /api/messages
// One entry per (item, other person) conversation, newest first
async function getInbox(req, res) {
  try {
    const me = req.user._id;

    const messages = await Message.find({ $or: [{ sender: me }, { receiver: me }] })
      .sort({ createdAt: -1 })
      .populate('sender', 'name')
      .populate('receiver', 'name')
      .populate('item', 'itemName type');

    const seen = new Set();
    const conversations = [];

    for (const m of messages) {
      if (!m.sender || !m.receiver || !m.item) continue;

      const other = m.sender._id.equals(me) ? m.receiver : m.sender;
      const key = `${m.item._id}-${other._id}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const unread = messages.filter(
        (x) =>
          x.item &&
          x.sender &&
          x.receiver &&
          x.item._id.equals(m.item._id) &&
          x.sender._id.equals(other._id) &&
          x.receiver._id.equals(me) &&
          !x.read
      ).length;

      conversations.push({
        item: m.item,
        otherUser: { _id: other._id, name: other.name },
        lastMessage: m.text,
        lastAt: m.createdAt,
        unread,
      });
    }

    res.json({ success: true, conversations });
  } catch (err) {
    console.error('Get inbox error:', err);
    res.status(500).json({ success: false, message: 'Server error while fetching inbox.' });
  }
}

// GET /api/messages/:itemId/:otherUserId
async function getConversation(req, res) {
  try {
    const { itemId, otherUserId } = req.params;

    if (!mongoose.isValidObjectId(itemId) || !mongoose.isValidObjectId(otherUserId)) {
      return res.status(400).json({ success: false, message: 'Invalid item or user id.' });
    }

    const me = req.user._id;

    const messages = await Message.find({
      item: itemId,
      $or: [
        { sender: me, receiver: otherUserId },
        { sender: otherUserId, receiver: me },
      ],
    })
      .sort({ createdAt: 1 })
      .populate('sender', 'name');

    // Opening the chat marks the other person's messages as read
    await Message.updateMany(
      { item: itemId, sender: otherUserId, receiver: me, read: false },
      { read: true }
    );

    res.json({ success: true, messages });
  } catch (err) {
    console.error('Get conversation error:', err);
    res.status(500).json({ success: false, message: 'Server error while fetching messages.' });
  }
}

module.exports = { sendMessage, getInbox, getConversation };