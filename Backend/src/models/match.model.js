const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  lostItem:  { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  foundItem: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  score:     { type: Number, required: true },           // 0-100
   breakdown: { category: Number, location: Number, date: Number, keywords: Number },
  status: { type: String, enum: ['pending', 'confirmed', 'dismissed'], default: 'pending' },
}, { timestamps: true });

// The same lost/found pair can only be saved once
matchSchema.index({ lostItem: 1, foundItem: 1 }, { unique: true });

module.exports = mongoose.model('Match', matchSchema);