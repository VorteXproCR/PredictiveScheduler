const mongoose = require('mongoose');

const metricsSchema = new mongoose.Schema({
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true,
    index: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  metrics: {
    impressions: {
      type: Number,
      default: 0
    },
    views: {
      type: Number,
      default: 0
    },
    clicks: {
      type: Number,
      default: 0
    },
    shares: {
      type: Number,
      default: 0
    },
    likes: {
      type: Number,
      default: 0
    },
    comments: {
      type: Number,
      default: 0
    },
    unsubscribe: {
      type: Number,
      default: 0
    }
  },
  engagementRate: {
    type: Number,
    default: 0
  },
  clickThroughRate: {
    type: Number,
    default: 0
  },
  source: {
    type: String,
    enum: ['email', 'social', 'blog', 'newsletter', 'other'],
    default: 'blog'
  },
  demographics: {
    countries: [{
      country: String,
      count: Number
    }],
    devices: [{
      device: String,
      count: Number
    }]
  }
}, {
  timestamps: true
});

// Calculate engagement and CTR rates
metricsSchema.pre('save', function(next) {
  if (this.metrics.impressions > 0) {
    const totalEngagement = this.metrics.clicks + this.metrics.shares + 
                           this.metrics.likes + this.metrics.comments;
    this.engagementRate = (totalEngagement / this.metrics.impressions) * 100;
    this.clickThroughRate = (this.metrics.clicks / this.metrics.impressions) * 100;
  }
  next();
});

// Compound index for time-series queries
metricsSchema.index({ postId: 1, date: -1 });

module.exports = mongoose.model('Metrics', metricsSchema);

