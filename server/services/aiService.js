const OpenAI = require('openai');
const Anthropic = require('@anthropic-ai/sdk');

class AIService {
  constructor() {
    this.provider = process.env.AI_PROVIDER || 'openai';
    this.openai = null;
    this.claude = null;

    this.initializeClients();
  }

  initializeClients() {
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }

    if (process.env.CLAUDE_API_KEY) {
      this.claude = new Anthropic({
        apiKey: process.env.CLAUDE_API_KEY,
      });
    }
  }

  async analyzePatterns(posts, metrics) {
    const prompt = this.buildPatternAnalysisPrompt(posts, metrics);

    try {
      if (this.provider === 'openai' && this.openai) {
        return await this.analyzeWithOpenAI(prompt);
      } else if (this.provider === 'claude' && this.claude) {
        return await this.analyzeWithClaude(prompt);
      } else {
        return this.generateMockAnalysis(posts, metrics);
      }
    } catch (error) {
      console.error('AI Analysis Error:', error);
      return this.generateMockAnalysis(posts, metrics);
    }
  }

  async recommendOptimalTimes(posts, metrics) {
    const prompt = this.buildTimeRecommendationPrompt(posts, metrics);

    try {
      if (this.provider === 'openai' && this.openai) {
        return await this.analyzeWithOpenAI(prompt);
      } else if (this.provider === 'claude' && this.claude) {
        return await this.analyzeWithClaude(prompt);
      } else {
        return this.generateMockTimeRecommendations();
      }
    } catch (error) {
      console.error('AI Time Recommendation Error:', error);
      return this.generateMockTimeRecommendations();
    }
  }

  async generateHeadlines(content, category, context = {}) {
    const prompt = this.buildHeadlinePrompt(content, category, context);

    try {
      if (this.provider === 'openai' && this.openai) {
        return await this.analyzeWithOpenAI(prompt);
      } else if (this.provider === 'claude' && this.claude) {
        return await this.analyzeWithClaude(prompt);
      } else {
        return this.generateMockHeadlines(content, category);
      }
    } catch (error) {
      console.error('AI Headline Generation Error:', error);
      return this.generateMockHeadlines(content, category);
    }
  }

  buildPatternAnalysisPrompt(posts, metrics) {
    return `
Analyze the following content performance data and provide insights:

**Posts Overview:**
- Total Posts: ${posts.length}
- Categories: ${[...new Set(posts.map(p => p.category))].join(', ')}

**Engagement Summary:**
- Total Views: ${metrics.reduce((sum, m) => sum + (m.metrics?.views || 0), 0)}
- Total Clicks: ${metrics.reduce((sum, m) => sum + (m.metrics?.clicks || 0), 0)}
- Total Shares: ${metrics.reduce((sum, m) => sum + (m.metrics?.shares || 0), 0)}
- Avg Engagement Rate: ${this.calculateAverage(metrics, 'engagementRate')}%
- Avg CTR: ${this.calculateAverage(metrics, 'clickThroughRate')}%

Please provide:
1. Key performance insights
2. Best performing content categories
3. Engagement patterns by day and time
4. Suggestions for improvement

Format response as JSON with structure:
{
  "insights": [],
  "topCategories": [],
  "timePatterns": {},
  "recommendations": []
}
`;
  }

  buildTimeRecommendationPrompt(posts, metrics) {
    return `
Based on the following engagement data, recommend optimal posting times:

**Posting Schedule:**
- Published Posts: ${posts.filter(p => p.status === 'published').length}
- Scheduled Posts: ${posts.filter(p => p.status === 'scheduled').length}

**Engagement by Hour (if available):**
Calculate the best times based on historical performance.

Please provide:
1. Best days of the week to post
2. Best times of day (hourly)
3. Expected engagement boost
4. Any seasonal patterns

Format response as JSON:
{
  "bestDays": [{ "day": "Monday", "score": 85 }],
  "bestTimes": [{ "hour": 10, "score": 92 }],
  "seasonalPatterns": [],
  "overallRecommendation": ""
}
`;
  }

  buildHeadlinePrompt(content, category, context) {
    return `
Generate 5 compelling, click-worthy headlines for the following content:

**Content Preview:** ${content.substring(0, 500)}
**Category:** ${category}
**Context:** ${JSON.stringify(context)}

Requirements:
- Attention-grabbing and curiosity-inducing
- Maximum 80 characters each
- Include power words and emotional triggers
- Suitable for ${category} content
- A/B testable variations

Format response as JSON:
{
  "headlines": [
    { "text": "...", "type": "question/how-to/list/urgency" }
  ],
  "tips": []
}
`;
  }

  async analyzeWithOpenAI(prompt) {
    const response = await this.openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a content marketing expert and data analyst specializing in engagement optimization. Always respond in valid JSON format.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    const content = response.choices[0].message.content;
    try {
      return JSON.parse(content);
    } catch {
      return { raw: content };
    }
  }

  async analyzeWithClaude(prompt) {
    const response = await this.claude.messages.create({
      model: process.env.CLAUDE_MODEL || 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    const content = response.content[0].text;
    try {
      return JSON.parse(content);
    } catch {
      return { raw: content };
    }
  }

  calculateAverage(metrics, field) {
    if (!metrics.length) return 0;
    const validMetrics = metrics.filter(m => m[field] !== undefined);
    if (!validMetrics.length) return 0;
    return (validMetrics.reduce((sum, m) => sum + m[field], 0) / validMetrics.length).toFixed(2);
  }

  generateMockAnalysis(posts, metrics) {
    return {
      insights: [
        'Content published on weekdays shows 23% higher engagement',
        'Technology and business categories perform best',
        'Posts with 1500-2000 words have optimal engagement',
        'Morning posts (8-11 AM) outperform evening posts'
      ],
      topCategories: [
        { category: 'technology', avgEngagement: 8.5 },
        { category: 'business', avgEngagement: 7.2 },
        { category: 'marketing', avgEngagement: 6.8 }
      ],
      timePatterns: {
        bestDays: ['Tuesday', 'Wednesday', 'Thursday'],
        bestHours: [9, 10, 11, 14, 15],
        worstDays: ['Saturday', 'Sunday']
      },
      recommendations: [
        'Focus on technology and business content',
        'Schedule posts for mid-morning (9-11 AM)',
        'Increase posting frequency on weekdays',
        'Use more visual content in posts'
      ]
    };
  }

  generateMockTimeRecommendations() {
    return {
      bestDays: [
        { day: 'Tuesday', score: 92, engagement: 'High' },
        { day: 'Wednesday', score: 89, engagement: 'High' },
        { day: 'Thursday', score: 87, engagement: 'Medium-High' },
        { day: 'Monday', score: 78, engagement: 'Medium' },
        { day: 'Friday', score: 72, engagement: 'Medium' }
      ],
      bestTimes: [
        { hour: 9, day: 'Tuesday', score: 95, reason: 'Peak morning engagement' },
        { hour: 10, day: 'Tuesday', score: 93, reason: 'High attention span' },
        { hour: 14, day: 'Wednesday', score: 91, reason: 'Post-lunch engagement' },
        { hour: 15, day: 'Thursday', score: 90, reason: 'End-of-work productivity' }
      ],
      seasonalPatterns: [
        { pattern: 'Higher engagement in Q4', months: ['Oct', 'Nov', 'Dec'] },
        { pattern: 'Summer dip in July-August', months: ['Jul', 'Aug'] }
      ],
      overallRecommendation: 'Schedule most important posts for Tuesday-Thursday between 9-11 AM or 2-4 PM for optimal engagement.'
    };
  }

  generateMockHeadlines(content, category) {
    const templates = {
      technology: [
        { text: 'The Future of Tech: 5 Trends You Can\'t Ignore', type: 'list' },
        { text: 'How AI is Revolutionizing the Industry', type: 'how-to' },
        { text: 'Stop Doing This If You Want to Succeed in Tech', type: 'urgency' }
      ],
      marketing: [
        { text: 'The Ultimate Marketing Guide for 2024', type: 'ultimate-guide' },
        { text: 'Why Your Marketing Strategy Isn\'t Working', type: 'problem' },
        { text: '10 Secrets Successful Marketers Don\'t Want You to Know', type: 'list' }
      ],
      business: [
        { text: 'How to Scale Your Business Without Breaking Things', type: 'how-to' },
        { text: 'The Business Playbook: Strategies That Actually Work', type: 'guide' },
        { text: 'Stop Making These Common Business Mistakes', type: 'urgency' }
      ],
      lifestyle: [
        { text: 'Transform Your Life With These Simple Habits', type: 'how-to' },
        { text: 'The Secret to Living Your Best Life', type: 'secret' },
        { text: 'Lifestyle Hacks That Will Change Everything', type: 'list' }
      ],
      education: [
        { text: 'Learn This Skill in 30 Days: A Complete Guide', type: 'how-to' },
        { text: 'The Science of Effective Learning', type: 'science' },
        { text: 'Education Tips That Actually Work', type: 'tips' }
      ],
      entertainment: [
        { text: 'You Won\'t Believe What Happened Next', type: 'curiosity' },
        { text: 'The Inside Story Everyone\'s Talking About', type: 'exclusive' },
        { text: 'Entertainment News That Matters', type: 'news' }
      ],
      default: [
        { text: 'Everything You Need to Know About This Topic', type: 'comprehensive' },
        { text: 'Why This Matters More Than You Think', type: 'importance' },
        { text: 'The Complete Guide to Success', type: 'guide' }
      ]
    };

    const headlines = templates[category] || templates.default;

    return {
      headlines: headlines,
      tips: [
        'Use numbers to increase click-through rates',
        'Ask questions to engage readers',
        'Create urgency without being pushy',
        'Keep headlines clear and benefit-driven'
      ]
    };
  }
}

module.exports = new AIService();

