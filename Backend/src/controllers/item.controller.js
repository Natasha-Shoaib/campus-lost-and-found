// Controllers only export handler functions; routing belongs in the routes files
const Item = require('../models/item.model');
const Match = require('../models/match.model');
const mongoose = require('mongoose');
const { runMatching, OPEN } = require('../utils/matching');

// ---------------------------------------------------------------
// Filter helpers (search, location, category, date range)
// ---------------------------------------------------------------

// Escape user text so it is safe inside a regular expression
function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Build the MongoDB query for the lost / found list pages.
// Supported query params: search, location, category, from, to  (from/to = YYYY-MM-DD)
function buildFilter(type, q) {
  const { search, location, from, to } = q;

  // 'active' is the original status; 'open' is the newer status-flow name.
  // Accepting both keeps the lists working whichever one your model saves.
  const query = { type, status: { $in: ['active', 'open'] } };

  if (search && search.trim()) {
    const s = escapeRegex(search.trim());
    query.$or = [
      { itemName: { $regex: s, $options: 'i' } },
      { description: { $regex: s, $options: 'i' } },
      { location: { $regex: s, $options: 'i' } },
    ];
  }

  // Location dropdown (case-insensitive, also matches older free-text locations)
  if (location && location.trim()) {
    query.location = { $regex: escapeRegex(location.trim()), $options: 'i' };
  }

  // Date range on the date the item was lost/found
  const dateFilter = {};
  if (from) {
    const start = new Date(from);
    if (!isNaN(start)) dateFilter.$gte = start;
  }
  if (to) {
    const end = new Date(to);
    if (!isNaN(end)) {
      end.setUTCHours(23, 59, 59, 999); // include the whole "to" day
      dateFilter.$lte = end;
    }
  }
  if (Object.keys(dateFilter).length > 0) query.date = dateFilter;

  // Category filter (electronics, documents, bags, keys, clothing, other)
  if (q.category && q.category.trim()) query.category = q.category.trim();

  return query;
}

// POST /api/items/lost
async function reportLostItem(req, res) {
  try {
    const { itemName, description, category, location, date } = req.body;

    if (!itemName || !description || !location || !date) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    const item = new Item({
      type: 'lost',
      itemName,
      description,
      category: category || 'other',
      location,
      date: new Date(date),
      image: req.file ? req.uploadedImageUrl || req.file.filename : null,
      reportedBy: req.user._id,
    });

    await item.save();
    await item.populate('reportedBy', 'name department');

    // Matching must never stop the post from being saved
    let matches = [];
    try { matches = await runMatching(item); } catch (e) { console.error('Matching error:', e); }

    res.status(201).json({
      success: true,
      message: 'Lost item reported successfully!',
      item,
      matches,
    });
  } catch (err) {
    console.error('Add lost item error:', err);
    res.status(500).json({ success: false, message: 'Server error while reporting lost item.' });
  }
}

// POST /api/items/found
async function reportFoundItem(req, res) {
  try {
    const { itemName, description, category, location, date } = req.body;

    if (!itemName || !description || !location || !date) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    const item = new Item({
      type: 'found',
      itemName,
      description,
      category: category || 'other',
      location,
      date: new Date(date),
      image: req.file ? req.uploadedImageUrl || req.file.filename : null,
      reportedBy: req.user._id,
    });

    await item.save();
    await item.populate('reportedBy', 'name department');

    let matches = [];
    try { matches = await runMatching(item); } catch (e) { console.error('Matching error:', e); }

    res.status(201).json({
      success: true,
      message: 'Found item reported successfully!',
      item,
      matches,
    });
  } catch (err) {
    console.error('Add found item error:', err);
    res.status(500).json({ success: false, message: 'Server error while reporting found item.' });
  }
}

// GET /api/items/lost?search=&location=&category=&from=&to=&page=&limit=
async function getLostItems(req, res) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const query = buildFilter('lost', req.query);

    const total = await Item.countDocuments(query);
    const items = await Item.find(query)
      .populate('reportedBy', 'name department')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Get lost items error:', err);
    res.status(500).json({ success: false, message: 'Server error while fetching lost items.' });
  }
}

// GET /api/items/found?search=&location=&category=&from=&to=&page=&limit=
async function getFoundItems(req, res) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const query = buildFilter('found', req.query);

    const total = await Item.countDocuments(query);
    const items = await Item.find(query)
      .populate('reportedBy', 'name department')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Get found items error:', err);
    res.status(500).json({ success: false, message: 'Server error while fetching found items.' });
  }
}

// GET /api/items/matches  (reads the saved, scored matches)
async function getMatches(req, res) {
  try {
    const saved = await Match.find({ status: { $ne: 'dismissed' } })
      .sort({ score: -1 })
      .populate({ path: 'lostItem', populate: { path: 'reportedBy', select: 'name' } })
      .populate({ path: 'foundItem', populate: { path: 'reportedBy', select: 'name department' } });

    const byLost = new Map();
    for (const m of saved) {
      if (!m.lostItem || !m.foundItem) continue;                     // item was deleted
      if (!OPEN.includes(m.lostItem.status) || !OPEN.includes(m.foundItem.status)) continue;
      const key = String(m.lostItem._id);
      if (!byLost.has(key)) byLost.set(key, { lostItem: m.lostItem, foundMatches: [] });
      byLost.get(key).foundMatches.push({ ...m.foundItem.toObject(), matchScore: m.score });
    }

    res.json({ success: true, matches: [...byLost.values()] });
  } catch (err) {
    console.error('Get matches error:', err);
    res.status(500).json({ success: false, message: 'Server error while fetching matches.' });
  }
}

// GET /api/items/:id
async function getItemById(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid item id.' });
    }

    const item = await Item.findById(req.params.id)
      .populate('reportedBy', 'name collegeId department');

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    res.json({ success: true, item });
  } catch (err) {
    console.error('Get item error:', err);
    res.status(500).json({ success: false, message: 'Server error while fetching item.' });
  }
}

// PATCH /api/items/:id/resolve
async function resolveItem(req, res) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found.' });

    if (item.reportedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    item.status = 'resolved';
    await item.save();

    res.json({ success: true, message: 'Item marked as resolved.', item });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
}

// GET /api/items/stats
async function getStats(req, res) {
  try {
    const [lostCount, foundCount] = await Promise.all([
      Item.countDocuments({ type: 'lost', status: 'active' }),
      Item.countDocuments({ type: 'found', status: 'active' }),
    ]);

    // Number of open lost items that have at least one saved match
    const lostIds = await Match.distinct('lostItem');
    const matchCount = await Item.countDocuments({ _id: { $in: lostIds }, status: { $in: OPEN } });

    res.json({ success: true, stats: { lost: lostCount, found: foundCount, matches: matchCount } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error fetching stats.' });
  }
}

// PUT /api/items/:id
async function updateItem(req, res) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found.' });

    if (item.reportedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only edit your own posts.' });
    }

    if (item.status === 'resolved') {
      return res.status(400).json({ success: false, message: 'Resolved posts cannot be edited.' });
    }

    const { itemName, description, category, location, date } = req.body;
    if (itemName !== undefined) item.itemName = itemName;
    if (description !== undefined) item.description = description;
    if (category !== undefined) item.category = category;
    if (location !== undefined) item.location = location;
    if (date !== undefined) item.date = new Date(date);

    await item.save();
    await item.populate('reportedBy', 'name department');

    res.json({ success: true, message: 'Post updated successfully.', item });
  } catch (err) {
    console.error('Update item error:', err);
    res.status(500).json({ success: false, message: 'Server error while updating item.' });
  }
}

// DELETE /api/items/:id
async function deleteItem(req, res) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found.' });

    const isOwner = item.reportedBy.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not allowed to delete this post.' });
    }

    await item.deleteOne();
    res.json({ success: true, message: 'Post deleted successfully.' });
  } catch (err) {
    console.error('Delete item error:', err);
    res.status(500).json({ success: false, message: 'Server error while deleting item.' });
  }
}

module.exports = {
  reportLostItem,
  reportFoundItem,
  getLostItems,
  getFoundItems,
  getMatches,
  getItemById,
  resolveItem,
  getStats,
  updateItem,
  deleteItem,
};