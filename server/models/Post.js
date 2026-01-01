const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  content: {
    type: String,
    required: true
  },
  subjectLine: {
    type: String,
    trim: true,
    maxlength: 100
  },
  category: {
    type: String,
    enum: ['technology', 'marketing', 'lifestyle', 'business', 'education', 'entertainment', 'other'],
    default: 'other'
  },
  status: {
    type: String,
    enum: ['draft', 'scheduled', 'published', 'archived'],
    default: 'draft'
  },
  scheduledDate: {
    type: Date
  },
  publishedDate: {
    type: Date
  },
  author: {
    type: String,
    default: 'System'
  },
  tags: [{
    type: String,
    trim: true
  }],
  metadata: {
    platform: {
      type: String,
      default: 'blog'
    },
    wordCount: Number,
    readTime: Number // in minutes
  }
}, {
  timestamps: true
});

// Indexes for better query performance
postSchema.index({ status: 1, scheduledDate: 1 });
postSchema.index({ category: 1 });
postSchema.index({ createdAt: -1 });

// Virtual for checking if post is scheduled
postSchema.virtual('isScheduled').get(function() {
  return this.status === 'scheduled' && this.scheduledDate && this.scheduledDate > new Date();
});

// Transform output
postSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Post', postSchema);

