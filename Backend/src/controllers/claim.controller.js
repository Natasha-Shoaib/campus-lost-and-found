const mongoose = require('mongoose');
const Claim = require('../models/claim.model');
const Item = require('../models/item.model');
const { createNotification } = require('./notification.controller');

// POST /api/claims   body: { itemId, details }
async function createClaim(req, res) {
  try {
    const { itemId, details } = req.body;

    if (!mongoose.isValidObjectId(itemId) || typeof details !== 'string' || details.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'An item and ownership details (at least 10 characters) are required.',
      });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }
    if (item.type !== 'found') {
      return res.status(400).json({ success: false, message: 'Only found items can be claimed.' });
    }
    if (item.status !== 'active') {
      return res.status(400).json({ success: false, message: 'This item has already been returned.' });
    }
    if (item.reportedBy.equals(req.user._id)) {
      return res.status(400).json({ success: false, message: 'You cannot claim your own post.' });
    }

    const existing = await Claim.findOne({ item: item._id, claimant: req.user._id, status: 'pending' });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You already have a pending claim for this item.' });
    }

    const claim = await Claim.create({
      item: item._id,
      claimant: req.user._id,
      details: details.trim(),
    });

    await createNotification(
      item.reportedBy,
      'claim',
      `${req.user.name} claimed "${item.itemName}". Review the claim details.`,
      item._id
    );

    res.status(201).json({ success: true, claim });
  } catch (err) {
    console.error('Create claim error:', err);
    res.status(500).json({ success: false, message: 'Server error while submitting the claim.' });
  }
}

// GET /api/claims/mine  (claims I made)
async function getMyClaims(req, res) {
  try {
    const claims = await Claim.find({ claimant: req.user._id })
      .sort({ createdAt: -1 })
      .populate('item', 'itemName type status');

    res.json({ success: true, claims: claims.filter((c) => c.item) });
  } catch (err) {
    console.error('Get my claims error:', err);
    res.status(500).json({ success: false, message: 'Server error while loading your claims.' });
  }
}

// GET /api/claims/received  (claims on items I posted; admins see all)
async function getReceivedClaims(req, res) {
  try {
    let filter = {};

    if (req.user.role !== 'admin') {
      const myItems = await Item.find({ reportedBy: req.user._id }).select('_id');
      filter = { item: { $in: myItems.map((i) => i._id) } };
    }

    const claims = await Claim.find(filter)
      .sort({ createdAt: -1 })
      .populate('item', 'itemName type status')
      .populate('claimant', 'name department');

    res.json({ success: true, claims: claims.filter((c) => c.item && c.claimant) });
  } catch (err) {
    console.error('Get received claims error:', err);
    res.status(500).json({ success: false, message: 'Server error while loading claims.' });
  }
}

// PATCH /api/claims/:id   body: { decision: 'approved' | 'rejected', note }
async function reviewClaim(req, res) {
  try {
    const { id } = req.params;
    const { decision, note } = req.body;

    if (!mongoose.isValidObjectId(id) || !['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({ success: false, message: 'Decision must be approved or rejected.' });
    }

    const claim = await Claim.findById(id).populate('item');
    if (!claim) {
      return res.status(404).json({ success: false, message: 'Claim not found.' });
    }
    if (!claim.item) {
      return res.status(404).json({ success: false, message: 'The item for this claim no longer exists.' });
    }
    if (claim.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'This claim has already been reviewed.' });
    }

    // Only the person who posted the item, or an admin, can review
    const item = claim.item;
    const isOwner = String(item.reportedBy) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Only the poster or an admin can review this claim.' });
    }

    claim.status = decision;
    claim.reviewedBy = req.user._id;
    claim.reviewedAt = new Date();
    claim.reviewNote = typeof note === 'string' ? note.trim().slice(0, 300) : '';
    await claim.save();

    if (decision === 'approved') {
      // Same rule as the status feature: returned = resolved + returnedAt
      item.status = 'resolved';
      item.returnedAt = new Date();
      await item.save();

      // Reject the other pending claims for this item
      const others = await Claim.find({ item: item._id, status: 'pending', _id: { $ne: claim._id } });
      for (const other of others) {
        other.status = 'rejected';
        other.reviewedBy = req.user._id;
        other.reviewedAt = new Date();
        other.reviewNote = 'Another claim was approved for this item.';
        await other.save();
        await createNotification(
          other.claimant,
          'claim_update',
          `Your claim for "${item.itemName}" was rejected because another claim was approved.`,
          item._id
        );
      }
    }

    await createNotification(
      claim.claimant,
      'claim_update',
      decision === 'approved'
        ? `Your claim for "${item.itemName}" was approved. Use Messages to arrange the handover.`
        : `Your claim for "${item.itemName}" was rejected.`,
      item._id
    );

    res.json({ success: true, message: `Claim ${decision}.`, claim });
  } catch (err) {
    console.error('Review claim error:', err);
    res.status(500).json({ success: false, message: 'Server error while reviewing the claim.' });
  }
}

module.exports = { createClaim, getMyClaims, getReceivedClaims, reviewClaim };