const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const Metrics = require('../models/Metrics');

// Get engagement metrics overview
router.get('/engagement', async (req, res) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query;
    
    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const matchStage = Object.keys(dateFilter).length > 0 
      ? { date: dateFilter }
      : {};

    // Aggregate engagement metrics
    const engagementData = await Metrics.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            $dateToString: { 
              format: groupBy === 'week' ? '%Y-W%V' : '%Y-%m-%d', 
              date: '$date' 
            }
          },
          impressions: { $sum: '$metrics.impressions' },
          views: { $sum: '$metrics.views' },
          clicks: { $sum: '$metrics.clicks' },
          shares: { $sum: '$metrics.shares' },
          likes: { $sum: '$metrics.likes' },
          comments: { $sum: '$metrics.comments' },
          postsCount: { $sum: 1 },
          avgEngagement: { $avg: '$engagementRate' },
          avgCTR: { $avg: '$clickThroughRate' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get category performance
    const categoryPerformance = await Post.aggregate([
      { $match: { status: 'published' } },
      {
        $lookup: {
          from: 'metrics',
          localField: '_id',
          foreignField: 'postId',
          as: 'metricsData'
        }
      },
      {
        $project: {
          category: 1,
          metrics: { $arrayElemAt: ['$metricsData.metrics', 0] },
          engagementRate: { $arrayElemAt: ['$metricsData.engagementRate', 0] }
        }
      },
      {
        $group: {
          _id: '$category',
          totalViews: { $sum: '$metrics.views' },
          totalClicks: { $sum: '$metrics.clicks' },
          totalShares: { $sum: '$metrics.shares' },
          avgEngagement: { $avg: '$engagementRate' },
          postCount: { $sum: 1 }
        }
      },
      { $sort: { totalViews: -1 } }
    ]);

    // Time-based analysis
    const timeAnalysis = await Metrics.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { 
            dayOfWeek: { $dayOfWeek: '$date' },
            hour: { $hour: '$date' }
          },
          impressions: { $sum: '$metrics.impressions' },
          views: { $sum: '$metrics.views' },
          clicks: { $sum: '$metrics.clicks' },
          engagementRate: { $avg: '$engagementRate' }
        }
      },
      { $sort: { '_id.dayOfWeek': 1, '_id.hour': 1 } }
    ]);

    // Summary stats
    const summary = await Metrics.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          totalImpressions: { $sum: '$metrics.impressions' },
          totalViews: { $sum: '$metrics.views' },
          totalClicks: { $sum: '$metrics.clicks' },
          totalShares: { $sum: '$metrics.shares' },
          totalLikes: { $sum: '$metrics.likes' },
          totalComments: { $sum: '$metrics.comments' },
          avgEngagement: { $avg: '$engagementRate' },
          avgCTR: { $avg: '$clickThroughRate' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        overview: summary[0] || {},
        engagementOverTime: engagementData,
        categoryPerformance,
        timeAnalysis,
        dailyStats: await getDailyStats()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get posting patterns
router.get('/patterns', async (req, res) => {
  try {
    const posts = await Post.find({ status: 'published' })
      .select('scheduledDate category metrics.views metrics.clicks')
      .sort({ scheduledDate: -1 })
      .limit(100);

    // Analyze best performing posts
    const topPosts = await Post.aggregate([
      { $match: { status: 'published' } },
      {
        $lookup: {
          from: 'metrics',
          localField: '_id',
          foreignField: 'postId',
          as: 'metricsData'
        }
      },
      { $unwind: '$metricsData' },
      {
        $project: {
          title: 1,
          category: 1,
          scheduledDate: 1,
          views: '$metricsData.metrics.views',
          clicks: '$metricsData.metrics.clicks',
          shares: '$metricsData.metrics.shares',
          engagementRate: '$metricsData.engagementRate'
        }
      },
      { $sort: { views: -1 } },
      { $limit: 10 }
    ]);

    // Day of week distribution
    const dayDistribution = await Post.aggregate([
      { $match: { status: 'published' } },
      {
        $group: {
          _id: { $dayOfWeek: '$scheduledDate' },
          count: { $sum: 1 },
          avgViews: { $avg: '$metrics.views' }
        }
      }
    ]);

    // Hour distribution
    const hourDistribution = await Post.aggregate([
      { $match: { status: 'published', scheduledDate: { $exists: true } } },
      {
        $group: {
          _id: { $hour: '$scheduledDate' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: {
        topPosts,
        dayDistribution: mapDayNumbersToNames(dayDistribution),
        hourDistribution,
        patterns: await generatePatternInsights(posts)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Export posts to CSV
router.get('/export', async (req, res) => {
  try {
    const { format = 'csv' } = req.query;
    
    const posts = await Post.find().populate('metrics');
    
    if (format === 'csv') {
      const csv = generateCSV(posts);
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=posts_export.csv');
      return res.send(csv);
    }

    // Mock publishing API format
    if (format === 'api') {
      const apiFormat = posts.map(post => ({
        action: 'publish',
        content: {
          title: post.title,
          body: post.content,
          subject: post.subjectLine,
          scheduled_time: post.scheduledDate,
          tags: post.tags
        }
      }));

      return res.json({ success: true, data: apiFormat });
    }

    res.json({ success: true, data: posts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Mock publishing API integration
router.post('/publish/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    // Simulate publishing to external platform
    const publishResult = {
      success: true,
      platform: 'mock-platform',
      postId: post._id,
      publishedAt: new Date(),
      externalId: `ext_${Date.now()}`,
      status: 'published',
      url: `https://platform.com/posts/${post._id}`
    };

    // Update post status
    post.status = 'published';
    post.publishedDate = new Date();
    await post.save();

    res.json({ success: true, data: publishResult });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Helper functions
async function getDailyStats() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const stats = await Metrics.aggregate([
    { $match: { date: { $gte: today } } },
    {
      $group: {
        _id: null,
        views: { $sum: '$metrics.views' },
        clicks: { $sum: '$metrics.clicks' },
        shares: { $sum: '$metrics.shares' }
      }
    }
  ]);

  return stats[0] || { views: 0, clicks: 0, shares: 0 };
}

function mapDayNumbersToNames(distribution) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return distribution.map(item => ({
    day: days[item._id - 1],
    count: item.count,
    avgViews: item.avgViews || 0
  }));
}

async function generatePatternInsights(posts) {
  const insights = [];
  
  // Analyze posting frequency
  if (posts.length > 0) {
    insights.push({
      type: 'frequency',
      message: `Analyzed ${posts.length} published posts`,
      recommendation: 'Consider increasing posting frequency on high-engagement days'
    });
  }

  // Analyze category distribution
  const categories = {};
  posts.forEach(p => {
    categories[p.category] = (categories[p.category] || 0) + 1;
  });

  const topCategory = Object.entries(categories)
    .sort((a, b) => b[1] - a[1])[0];

  if (topCategory) {
    insights.push({
      type: 'category',
      message: `${topCategory[0]} content performs best`,
      recommendation: `Focus on ${topCategory[0]} content for better engagement`
    });
  }

  return insights;
}

function generateCSV(posts) {
  const headers = ['Title', 'Subject Line', 'Category', 'Status', 'Scheduled Date', 'Published Date', 'Views', 'Clicks', 'Shares'];
  const rows = posts.map(post => [
    `"${post.title.replace(/"/g, '""')}"`,
    `"${post.subjectLine || ''}"`,
    post.category,
    post.status,
    post.scheduledDate ? new Date(post.scheduledDate).toISOString() : '',
    post.publishedDate ? new Date(post.publishedDate).toISOString() : '',
    post.metrics?.views || 0,
    post.metrics?.clicks || 0,
    post.metrics?.shares || 0
  ]);

  return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
}

module.exports = router;

