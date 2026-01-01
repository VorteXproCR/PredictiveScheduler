// In-memory mock database for demo purposes
// This simulates MongoDB when the database is not available

const mockPosts = [
  {
    _id: '1',
    title: 'The Future of AI in Business: 5 Trends to Watch',
    content: 'Artificial Intelligence is transforming how businesses operate. In this comprehensive guide, we explore the top 5 AI trends that will shape the future of work...',
    subjectLine: 'Don\'t miss: The Future of AI in Business',
    category: 'technology',
    status: 'published',
    scheduledDate: new Date('2024-12-15T10:00:00'),
    publishedDate: new Date('2024-12-15T10:00:00'),
    author: 'Sarah Johnson',
    tags: ['AI', 'business', 'technology', 'trends'],
    metadata: { platform: 'blog', wordCount: 1200, readTime: 6 },
    createdAt: new Date('2024-12-10T08:00:00')
  },
  {
    _id: '2',
    title: 'Content Marketing Strategies That Actually Work in 2024',
    content: 'Content marketing continues to evolve. Discover proven strategies that drive engagement and conversions in the current digital landscape...',
    subjectLine: 'Content marketing secrets revealed',
    category: 'marketing',
    status: 'published',
    scheduledDate: new Date('2024-12-16T14:00:00'),
    publishedDate: new Date('2024-12-16T14:00:00'),
    author: 'Mike Chen',
    tags: ['marketing', 'content', 'strategy'],
    metadata: { platform: 'newsletter', wordCount: 1500, readTime: 8 },
    createdAt: new Date('2024-12-12T09:00:00')
  },
  {
    _id: '3',
    title: 'Productivity Hacks for Remote Teams',
    content: 'Working remotely presents unique challenges. Learn practical tips to boost productivity and maintain work-life balance when working from home...',
    subjectLine: 'Boost your remote team productivity',
    category: 'lifestyle',
    status: 'scheduled',
    scheduledDate: new Date('2024-12-20T09:00:00'),
    publishedDate: null,
    author: 'Emily Davis',
    tags: ['productivity', 'remote work', 'tips'],
    metadata: { platform: 'blog', wordCount: 900, readTime: 5 },
    createdAt: new Date('2024-12-14T11:00:00')
  },
  {
    _id: '4',
    title: 'Startup Funding Strategies: A Complete Guide',
    content: 'Securing funding is crucial for startup success. Explore various funding options and learn how to pitch your startup to investors effectively...',
    subjectLine: 'Everything you need to know about startup funding',
    category: 'business',
    status: 'published',
    scheduledDate: new Date('2024-12-18T11:00:00'),
    publishedDate: new Date('2024-12-18T11:00:00'),
    author: 'Content Team',
    tags: ['startup', 'funding', 'business'],
    metadata: { platform: 'blog', wordCount: 2000, readTime: 10 },
    createdAt: new Date('2024-12-13T10:00:00')
  },
  {
    _id: '5',
    title: 'Online Learning Best Practices for Professionals',
    content: 'Continuous learning is essential in today\'s fast-paced world. Discover effective strategies for online learning that help professionals upskill efficiently...',
    subjectLine: 'Master online learning as a professional',
    category: 'education',
    status: 'scheduled',
    scheduledDate: new Date('2024-12-22T15:00:00'),
    publishedDate: null,
    author: 'Sarah Johnson',
    tags: ['education', 'learning', 'professional development'],
    metadata: { platform: 'blog', wordCount: 1100, readTime: 6 },
    createdAt: new Date('2024-12-15T14:00:00')
  },
  {
    _id: '6',
    title: 'SEO Optimization Techniques for 2024',
    content: 'Search engine optimization is constantly changing. Stay ahead of the curve with these cutting-edge SEO techniques that will boost your rankings...',
    subjectLine: 'SEO secrets for 2024',
    category: 'marketing',
    status: 'published',
    scheduledDate: new Date('2024-12-19T08:00:00'),
    publishedDate: new Date('2024-12-19T08:00:00'),
    author: 'Mike Chen',
    tags: ['SEO', 'marketing', 'optimization'],
    metadata: { platform: 'blog', wordCount: 1800, readTime: 9 },
    createdAt: new Date('2024-12-14T08:00:00')
  }
];

const mockMetrics = [
  { postId: '1', impressions: 15000, views: 8500, clicks: 1200, shares: 450, likes: 890, comments: 56, engagementRate: 5.8 },
  { postId: '2', impressions: 12000, views: 6800, clicks: 950, shares: 380, likes: 720, comments: 42, engagementRate: 4.9 },
  { postId: '3', impressions: 8000, views: 4200, clicks: 580, shares: 220, likes: 410, comments: 28, engagementRate: 4.2 },
  { postId: '4', impressions: 20000, views: 12000, clicks: 1800, shares: 650, likes: 1500, comments: 95, engagementRate: 6.2 },
  { postId: '5', impressions: 6000, views: 3500, clicks: 420, shares: 180, likes: 320, comments: 22, engagementRate: 3.8 },
  { postId: '6', impressions: 18000, views: 9800, clicks: 1400, shares: 520, likes: 1100, comments: 68, engagementRate: 5.5 }
];

class MockDB {
  constructor() {
    this.posts = [...mockPosts];
    this.metrics = [...mockMetrics];
    this.idCounter = 7;
  }

  async getPosts(filter = {}) {
    let results = [...this.posts];
    
    if (filter.status) {
      results = results.filter(p => p.status === filter.status);
    }
    if (filter.category) {
      results = results.filter(p => p.category === filter.category);
    }
    
    return results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async getPost(id) {
    return this.posts.find(p => p._id === id);
  }

  async createPost(data) {
    const newPost = {
      _id: String(this.idCounter++),
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.posts.push(newPost);
    return newPost;
  }

  async updatePost(id, data) {
    const index = this.posts.findIndex(p => p._id === id);
    if (index === -1) return null;
    
    this.posts[index] = { ...this.posts[index], ...data, updatedAt: new Date() };
    return this.posts[index];
  }

  async deletePost(id) {
    const index = this.posts.findIndex(p => p._id === id);
    if (index === -1) return false;
    
    this.posts.splice(index, 1);
    return true;
  }

  async getMetrics(postId) {
    return this.metrics.filter(m => m.postId === postId);
  }

  async getEngagementOverview() {
    const total = this.metrics.reduce((acc, m) => ({
      totalImpressions: acc.totalImpressions + m.impressions,
      totalViews: acc.totalViews + m.views,
      totalClicks: acc.totalClicks + m.clicks,
      totalShares: acc.totalShares + m.shares,
      totalLikes: acc.totalLikes + m.likes,
      totalComments: acc.totalComments + m.comments
    }), { totalImpressions: 0, totalViews: 0, totalClicks: 0, totalShares: 0, totalLikes: 0, totalComments: 0 });

    const avgEngagement = this.metrics.reduce((sum, m) => sum + m.engagementRate, 0) / this.metrics.length;

    return {
      ...total,
      avgEngagement: avgEngagement.toFixed(2),
      postCount: this.posts.filter(p => p.status === 'published').length
    };
  }

  async getCategoryPerformance() {
    const categories = {};
    this.posts.forEach(post => {
      if (post.status === 'published') {
        const postMetrics = this.metrics.find(m => m.postId === post._id);
        if (!categories[post.category]) {
          categories[post.category] = { views: 0, clicks: 0, shares: 0, count: 0 };
        }
        categories[post.category].views += postMetrics?.views || 0;
        categories[post.category].clicks += postMetrics?.clicks || 0;
        categories[post.category].shares += postMetrics?.shares || 0;
        categories[post.category].count++;
      }
    });

    return Object.entries(categories).map(([category, data]) => ({
      category,
      ...data,
      avgEngagement: ((data.clicks / data.views) * 100).toFixed(2)
    }));
  }

  async getScheduledPosts() {
    return this.posts
      .filter(p => ['scheduled', 'published'].includes(p.status) && p.scheduledDate)
      .map(p => ({
        id: p._id,
        title: p.title,
        subjectLine: p.subjectLine,
        status: p.status,
        start: p.scheduledDate,
        category: p.category
      }));
  }
}

module.exports = new MockDB();

