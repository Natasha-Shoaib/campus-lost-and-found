const Item = require('../models/item.model');
const Match = require('../models/match.model');
const { createNotification } = require('../controllers/notification.controller');
const User = require('../models/user.model');
const { sendMatchEmail } = require('./email');

const THRESHOLD = 60;                 // minimum score (0-100) to save a match
const OPEN = ['active', 'open'];      // statuses that can still be matched
const STOP = new Set(['the', 'and', 'with', 'for', 'has', 'have', 'was', 'were', 'this', 'that', 'from', 'are', 'its']);

// Split text into a set of lowercase keywords (no short or common words)
const words = (text) =>
  new Set(
    String(text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)
      .filter((w) => w.length > 2 && !STOP.has(w))
  );

// Common words divided by the size of the smaller text (short texts need this)
function overlap(a, b) {
  if (!a.size || !b.size) return 0;
  let common = 0;
  a.forEach((w) => { if (b.has(w)) common++; });
  return common / Math.min(a.size, b.size);
}

// Same category = full points. Two 'other' items only get a third, since 'other' is vague.
function categoryScore(a, b) {
  const x = a || 'other';
  const y = b || 'other';
  if (x !== y) return 0;
  return x === 'other' ? 0.33 : 1;
}

// Same location = full points, one name inside the other ("Library" / "Main Library") = half
function locationScore(a, b) {
  const x = String(a || '').toLowerCase().trim();
  const y = String(b || '').toLowerCase().trim();
  if (!x || !y) return 0;
  if (x === y) return 1;
  return x.includes(y) || y.includes(x) ? 0.5 : 0;
}

// 1 day or less apart = full points, 14 days or more = 0, linear in between
function dateScore(a, b) {
  const days = Math.abs(new Date(a) - new Date(b)) / 86400000;
  if (isNaN(days)) return 0;
  if (days <= 1) return 1;
  if (days >= 14) return 0;
  return 1 - (days - 1) / 13;
}

// 30 category + 30 location + 20 date + 20 keywords (title + description)
function scoreMatch(lost, found) {
  const breakdown = {
    category: Math.round(30 * categoryScore(lost.category, found.category)),
    location: Math.round(30 * locationScore(lost.location, found.location)),
    date: Math.round(20 * dateScore(lost.date, found.date)),
    keywords: Math.round(
      20 * overlap(
        words(`${lost.itemName} ${lost.description}`),
        words(`${found.itemName} ${found.description}`)
      )
    ),
  };
  const score = breakdown.category + breakdown.location + breakdown.date + breakdown.keywords;
  return { score, breakdown };
}

const uid = (u) => String(u._id || u);

async function notifyBoth(lost, found, score) {
  try {
    await createNotification(uid(lost.reportedBy), 'match',
      `A possible match was found for your lost item "${lost.itemName}".`, lost._id);
    await createNotification(uid(found.reportedBy), 'match',
      `Your found item "${found.itemName}" may match a lost item.`, found._id);
  } catch (err) {
    console.error('Match notification error:', err);
  }

  // 6.11: email both users (a failure here never stops matching)
  try {
    const [lostUser, foundUser] = await Promise.all([
      User.findById(uid(lost.reportedBy)).select('name email'),
      User.findById(uid(found.reportedBy)).select('name email'),
    ]);
    await Promise.all([
      sendMatchEmail({ to: lostUser?.email, name: lostUser?.name, yourItem: lost, matchedItem: found, score }),
      sendMatchEmail({ to: foundUser?.email, name: foundUser?.name, yourItem: found, matchedItem: lost, score }),
    ]);
  } catch (err) {
    console.error('Match email error:', err);
  }
}

// Compare a newly reported item with all open items of the opposite type.
// Saves matches above THRESHOLD and notifies both users (only the first time).
async function runMatching(newItem) {
  const opposite = newItem.type === 'lost' ? 'found' : 'lost';
  const candidates = await Item.find({
    type: opposite,
    status: { $in: OPEN },
    reportedBy: { $ne: uid(newItem.reportedBy) },   // don't match a user with themselves
  }).populate('reportedBy', 'name department');

  const results = [];
  for (const other of candidates) {
    const lost = newItem.type === 'lost' ? newItem : other;
    const found = newItem.type === 'lost' ? other : newItem;
    const { score, breakdown } = scoreMatch(lost, found);
    if (score < THRESHOLD) continue;

    const res = await Match.updateOne(
      { lostItem: lost._id, foundItem: found._id },
      { $set: { score, breakdown }, $setOnInsert: { status: 'pending' } },
      { upsert: true }
    );
      if (res.upsertedCount > 0) await notifyBoth(lost, found, score);

    results.push({ ...other.toObject(), matchScore: score });
  }
  return results.sort((a, b) => b.matchScore - a.matchScore);
}

module.exports = { runMatching, scoreMatch, THRESHOLD, OPEN };