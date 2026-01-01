import { aiAPI } from './api';

// AI Service for client-side operations
class AIService {
  constructor() {
    this.cache = new Map();
    this.requestQueue = [];
    this.isProcessing = false;
  }

  // Analyze engagement patterns
  async analyzePatterns(startDate, endDate) {
    const cacheKey = `patterns-${startDate}-${endDate}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const response = await aiAPI.analyzePatterns({ startDate, endDate });
      this.cache.set(cacheKey, response.data);
      return response.data;
    } catch (error) {
      console.error('Error analyzing patterns:', error);
      throw error;
    }
  }

  // Get optimal posting time recommendations
  async getTimeRecommendations(category, contentType) {
    const cacheKey = `time-${category}-${contentType}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const response = await aiAPI.recommendTime({ category, contentType });
      this.cache.set(cacheKey, response.data);
      return response.data;
    } catch (error) {
      console.error('Error getting time recommendations:', error);
      throw error;
    }
  }

  // Generate headlines for content
  async generateHeadlines(content, category, context = {}) {
    const cacheKey = `headlines-${this.hashContent(content)}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const response = await aiAPI.generateHeadline({ content, category, context });
      this.cache.set(cacheKey, response.data);
      return response.data;
    } catch (error) {
      console.error('Error generating headlines:', error);
      throw error;
    }
  }

  // Batch generate headlines
  async generateHeadlinesBatch(posts) {
    try {
      const response = await aiAPI.generateHeadlinesBatch(posts);
      return response.data;
    } catch (error) {
      console.error('Error in batch headline generation:', error);
      throw error;
    }
  }

  // Optimize content
  async optimizeContent(content, category) {
    try {
      const response = await aiAPI.optimizeContent({ content, category });
      return response.data;
    } catch (error) {
      console.error('Error optimizing content:', error);
      throw error;
    }
  }

  // Predict engagement for scheduled post
  async predictEngagement(scheduledDate, category, title, content) {
    try {
      const response = await aiAPI.predictEngagement({
        scheduledDate,
        category,
        title,
        content
      });
      return response.data;
    } catch (error) {
      console.error('Error predicting engagement:', error);
      throw error;
    }
  }

  // Clear cache
  clearCache() {
    this.cache.clear();
  }

  // Helper to hash content for cache key
  hashContent(content) {
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  }

  // Debounced headline generation
  debouncedGenerateHeadlines(content, category, context, delay = 500) {
    return new Promise((resolve) => {
      setTimeout(async () => {
        try {
          const result = await this.generateHeadlines(content, category, context);
          resolve(result);
        } catch (error) {
          resolve(null);
        }
      }, delay);
    });
  }

  // Get headline templates based on type
  getHeadlineTemplates() {
    return {
      question: [
        'Why {topic} is the Key to Success',
        'How to Master {topic} in 30 Days',
        'What No One Tells You About {topic}',
        'Is {topic} Right for You?',
        'The Ultimate Guide to {topic}: Everything You Need to Know'
      ],
      list: [
        '10 Secrets About {topic} They Don\'t Want You to Know',
        '7 Proven Strategies for {topic}',
        '5 {topic} Mistakes to Avoid',
        '10 {topic} Tips from the Experts',
        'The Top 15 {topic} Trends in 2024'
      ],
      howTo: [
        'How to {topic} Like a Pro: A Step-by-Step Guide',
        'The Complete Beginner\'s Guide to {topic}',
        'Master {topic} in Record Time',
        'How to Get Started with {topic}',
        'The Science Behind Successful {topic}'
      ],
      urgency: [
        'Stop Doing This If You Want to Succeed in {topic}',
        'The {topic} Mistake That\'s Costing You Money',
        'Don\'t Miss Out on This {topic} Opportunity',
        'Limited Time: {topic} Strategies That Work',
        'The {topic} Alert You Can\'t Ignore'
      ],
      news: [
        'Breaking: Major Changes in {topic}',
        'New Research Reveals: {topic} Insights',
        '{topic} Update: What You Need to Know',
        'Latest {topic} Trends You Can\'t Miss',
        'Exclusive: The Future of {topic}'
      ]
    };
  }

  // Generate headlines using templates
  generateTemplateHeadlines(topic, category, count = 5) {
    const templates = this.getHeadlineTemplates();
    const categoryTemplates = templates[category] || templates.list;
    
    return categoryTemplates
      .slice(0, count)
      .map(template => ({
        text: template.replace('{topic}', topic),
        type: category
      }));
  }
}

export default new AIService();

