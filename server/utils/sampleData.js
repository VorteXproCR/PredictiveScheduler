const mongoose = require('mongoose');
const Post = require('../models/Post');
const Metrics = require('../models/Metrics');

// Sample data configuration
const categories = ['technology', 'marketing', 'lifestyle', 'business', 'education', 'entertainment'];
const topics = {
  technology: [
    'The Future of AI in Business', 'Machine Learning Trends 2024', 'Cloud Computing Best Practices',
    'Cybersecurity Essentials', 'DevOps Strategies', 'Blockchain Applications', 'IoT Innovations',
    'Data Science Career Guide', 'API Development Tips', 'Mobile App Development'
  ],
  marketing: [
    'Content Marketing Strategies', 'SEO Optimization Techniques', 'Social Media Engagement',
    'Email Marketing Campaigns', 'Brand Building Tips', 'Growth Hacking Methods',
    'Customer Acquisition Cost', 'Marketing Automation Guide', 'Influencer Marketing Tips',
    'Viral Content Creation'
  ],
  lifestyle: [
    'Productivity Hacks for Remote Work', 'Work-Life Balance Tips', 'Healthy Habits for Success',
    'Mindfulness Practices', 'Travel Planning Guide', 'Personal Finance Tips',
    'Home Office Setup', 'Time Management Strategies', 'Goal Setting Framework', 'Self-Improvement Journey'
  ],
  business: [
    'Startup Funding Strategies', 'Leadership Development', 'Business Model Canvas',
    'Strategic Planning Guide', 'Team Management Tips', 'Customer Retention Strategies',
    'Sales Funnel Optimization', 'Market Research Methods', 'Competitive Analysis',
    'Business Growth Hacks'
  ],
  education: [
    'Online Learning Best Practices', 'Certification Study Tips', 'Skill Development Strategies',
    'Knowledge Management', 'Corporate Training Programs', 'E-Learning Platforms',
    'Study Techniques for Professionals', 'Continuing Education Benefits', 'Career Transition Guide',
    'Professional Development Plan'
  ],
  entertainment: [
    'Movie Reviews 2024', 'Trending Music Artists', 'Gaming Industry Updates',
    'Streaming Platform Recommendations', 'Celebrity Interviews', 'Cultural Events Guide',
    'Podcast Recommendations', 'Book Club Selections', 'Comedy Specials Review', 'Entertainment Industry Trends'
  ]
};

const headlineTemplates = [
  'The Ultimate Guide to {topic}',
  'How to Master {topic} in 30 Days',
  '{topic}: Everything You Need to Know',
  'Why {topic} is Changing the Industry',
  '10 Secrets About {topic} They Don\'t Want You to Know',
  'The Science Behind {topic}',
  '{topic} Best Practices for 2024',
  'Stop Doing This If You Want to Succeed in {topic}',
  'How {topic} Can Transform Your Results',
  'The Complete {topic} Framework'
];

const contentTemplates = [
  `In today's rapidly evolving landscape, understanding {topic} has become essential for success. 
   This comprehensive guide will walk you through everything you need to know to get started and excel.
   
   ## Key Takeaways
   - Understanding the fundamentals
   - Implementing best practices
   - Measuring success effectively
   
   ## Getting Started
   The first step is to assess your current situation and identify areas for improvement. 
   Many professionals struggle with {topic} because they lack a clear strategy.
   
   ## Best Practices
   Research shows that organizations focusing on {topic} see significant improvements in their outcomes.
   Here are the most effective approaches based on data from industry leaders.
   
   ## Common Mistakes to Avoid
   1. Rushing the implementation
   2. Ignoring feedback loops
   3. Not measuring key metrics
   4. Failing to adapt to changes
   
   ## Conclusion
   Mastering {topic} takes time and dedication, but the rewards are well worth the effort. 
   Start implementing these strategies today and watch your results transform.`,

  `{topic} has been transforming industries across the globe. Companies that embrace these 
   methodologies are seeing unprecedented growth and efficiency.
   
   ## Why It Matters
   The impact of proper {topic} implementation cannot be overstated. Studies indicate that 
   organizations implementing these strategies see an average improvement of 40% in key metrics.
   
   ## Implementation Strategy
   Step-by-step approach to implementing {topic} in your organization:
   
   1. **Assessment** - Evaluate current state
   2. **Planning** - Develop comprehensive strategy
   3. **Execution** - Implement with careful monitoring
   4. **Optimization** - Continuously improve based on data
   
   ## Real-World Examples
   Case studies from leading organizations demonstrate the power of effective {topic} strategies.
   These success stories provide valuable insights for your own implementation.`
];

const daysOfWeek = [1, 2, 3, 4, 5]; // Monday to Friday
const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];

function randomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateDate(daysBack = 90) {
  const date = new Date();
  date.setDate(date.getDate() - randomInt(0, daysBack));
  date.setHours(randomElement(hours), randomInt(0, 59), 0, 0);
  return date;
}

function generateMetrics(publishedDate) {
  const daysSincePublished = Math.max(1, Math.floor((Date.now() - new Date(publishedDate)) / (1000 * 60 * 60 * 24)));
  const baseViews = randomInt(500, 5000);
  
  // Metrics decay over time but accumulate
  const impressions = Math.floor(baseViews * (1 + daysSincePublished * 0.1));
  const views = Math.floor(impressions * randomInt(40, 70) / 100);
  const clicks = Math.floor(views * randomInt(5, 25) / 100);
  const shares = Math.floor(clicks * randomInt(10, 40) / 100);
  const likes = Math.floor(clicks * randomInt(20, 50) / 100);
  const comments = Math.floor(shares * randomInt(5, 20) / 100);

  return {
    impressions,
    views,
    clicks,
    shares,
    likes,
    comments,
    unsubscribe: Math.floor(views * randomInt(0, 2) / 100)
  };
}

async function generateSampleData() {
  try {
    console.log('🗑️  Clearing existing data...');
    
    // Clear existing data
    await Post.deleteMany({});
    await Metrics.deleteMany({});

    console.log('📝 Generating sample posts and metrics...');
    
    const posts = [];
    const allMetrics = [];

    // Generate 50 sample posts
    for (let i = 0; i < 50; i++) {
      const category = randomElement(categories);
      const topic = randomElement(topics[category]);
      const isPublished = Math.random() > 0.3; // 70% published
      const scheduledDate = generateDate(60);
      
      const title = headlineTemplates
        .map(t => t.replace('{topic}', topic.split(' ').slice(0, 3).join(' ')))
        .reduce((acc, curr) => Math.random() > 0.5 ? curr : acc, topic);

      const content = randomElement(contentTemplates).replace(/{topic}/g, topic.toLowerCase());

      const post = new Post({
        title,
        content,
        subjectLine: `Don't miss: ${title}`,
        category,
        status: isPublished ? 'published' : 'scheduled',
        scheduledDate: scheduledDate,
        publishedDate: isPublished ? scheduledDate : null,
        author: randomElement(['Content Team', 'Sarah Johnson', 'Mike Chen', 'Emily Davis']),
        tags: [category, topic.toLowerCase().split(' ').slice(0, 2)],
        metadata: {
          platform: randomElement(['blog', 'newsletter', 'social']),
          wordCount: content.split(/\s+/).length,
          readTime: Math.ceil(content.split(/\s+/).length / 200)
        },
        createdAt: new Date(scheduledDate.getTime() - randomInt(1, 7) * 24 * 60 * 60 * 1000)
      });

      posts.push(post);

      // Generate metrics for published posts
      if (isPublished) {
        // Generate metrics for multiple days after publication
        const daysToGenerate = randomInt(7, 30);
        for (let d = 0; d < daysToGenerate; d++) {
          const metricsDate = new Date(scheduledDate);
          metricsDate.setDate(metricsDate.getDate() + d);
          
          if (metricsDate > new Date()) break;

          const dailyMetrics = generateMetrics(scheduledDate);
          const decayFactor = Math.pow(0.9, d); // Decay over time
          
          const metrics = new Metrics({
            postId: post._id,
            date: metricsDate,
            metrics: {
              impressions: Math.floor(dailyMetrics.impressions * decayFactor),
              views: Math.floor(dailyMetrics.views * decayFactor),
              clicks: Math.floor(dailyMetrics.clicks * decayFactor),
              shares: Math.floor(dailyMetrics.shares * decayFactor),
              likes: Math.floor(dailyMetrics.likes * decayFactor),
              comments: Math.floor(dailyMetrics.comments * decayFactor),
              unsubscribe: Math.floor(dailyMetrics.unsubscribe * decayFactor)
            },
            source: randomElement(['email', 'social', 'blog', 'newsletter']),
            demographics: {
              countries: [
                { country: 'United States', count: randomInt(40, 70) },
                { country: 'United Kingdom', count: randomInt(10, 20) },
                { country: 'Canada', count: randomInt(5, 15) }
              ],
              devices: [
                { device: 'desktop', count: randomInt(50, 70) },
                { device: 'mobile', count: randomInt(25, 40) },
                { device: 'tablet', count: randomInt(5, 15) }
              ]
            }
          });
          
          allMetrics.push(metrics);
        }
      }

      // Progress indicator
      if ((i + 1) % 10 === 0) {
        console.log(`   Generated ${i + 1}/50 posts...`);
      }
    }

    // Save all posts
    console.log('💾 Saving posts to database...');
    await Post.insertMany(posts);

    // Update metrics with correct postIds
    console.log('💾 Saving metrics to database...');
    
    // Get posts again to get their MongoDB _ids
    const savedPosts = await Post.find({});
    
    // Re-create metrics with correct postIds
    const metricsToSave = [];
    let postIndex = 0;
    
    for (let i = 0; i < 50; i++) {
      const post = savedPosts[i];
      if (post.status === 'published') {
        const daysToGenerate = randomInt(7, 30);
        for (let d = 0; d < daysToGenerate; d++) {
          const metricsDate = new Date(post.scheduledDate);
          metricsDate.setDate(metricsDate.getDate() + d);
          
          if (metricsDate > new Date()) break;

          const dailyMetrics = generateMetrics(post.scheduledDate);
          const decayFactor = Math.pow(0.9, d);
          
          metricsToSave.push({
            postId: post._id,
            date: metricsDate,
            metrics: {
              impressions: Math.floor(dailyMetrics.impressions * decayFactor),
              views: Math.floor(dailyMetrics.views * decayFactor),
              clicks: Math.floor(dailyMetrics.clicks * decayFactor),
              shares: Math.floor(dailyMetrics.shares * decayFactor),
              likes: Math.floor(dailyMetrics.likes * decayFactor),
              comments: Math.floor(dailyMetrics.comments * decayFactor),
              unsubscribe: Math.floor(dailyMetrics.unsubscribe * decayFactor)
            },
            source: randomElement(['email', 'social', 'blog', 'newsletter'])
          });
        }
      }
    }

    await Metrics.insertMany(metricsToSave);

    // Summary
    const stats = {
      totalPosts: await Post.countDocuments(),
      publishedPosts: await Post.countDocuments({ status: 'published' }),
      scheduledPosts: await Post.countDocuments({ status: 'scheduled' }),
      totalMetrics: await Metrics.countDocuments()
    };

    console.log('\n✅ Sample data generated successfully!');
    console.log(`📊 Statistics:`);
    console.log(`   - Total Posts: ${stats.totalPosts}`);
    console.log(`   - Published: ${stats.publishedPosts}`);
    console.log(`   - Scheduled: ${stats.scheduledPosts}`);
    console.log(`   - Metrics Records: ${stats.totalMetrics}`);
    console.log(`\n🌐 Open http://localhost:3000 to view the application`);

    return stats;
  } catch (error) {
    console.error('❌ Error generating sample data:', error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  require('dotenv').config();
  const connectDB = require('../config/db');
  
  connectDB()
    .then(() => generateSampleData())
    .then(() => {
      console.log('\n🎉 Seeding complete!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}

module.exports = generateSampleData;

