const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['lost', 'found'],
    required: true,
  },
  itemName: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
    category: {
    type: String,
    enum: ['electronics', 'documents', 'bags', 'keys', 'clothing', 'other'],
    default: 'other',   // older posts without a category get 'other'
  },
  
  location: {
    type: String,
    required: true,
    trim: true,
  },
  date: {
    type: Date,
    required: true,
  },
  image: {
    type: String, // ImageKit URL or local filename
    default: null,
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  // BUG FIX: original had enum ['open','resolved'] but controllers queried for 'active'
  // Unified to 'active' / 'resolved'
  status: {
    type: String,
    enum: ['active', 'resolved'],
    default: 'active',
  },
  matched: {
    type: Boolean,
    default: false,
  },
  returnedAt: {
    type: Date,
    default: null,
  },
}, { timestamps: true });

// Text index for search
itemSchema.index({ itemName: 'text', description: 'text' });

module.exports = mongoose.model('Item', itemSchema);


