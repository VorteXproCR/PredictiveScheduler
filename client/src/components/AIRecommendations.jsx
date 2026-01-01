import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import aiService from '../services/aiService';
import { toast } from 'react-toastify';

const AIRecommendations = () => {
  const { 
    getTimeRecommendations, 
    analyzePatterns, 
    aiRecommendations,
    loading 
  } = useApp();
  
  const [activeTab, setActiveTab] = useState('patterns');
  const [selectedCategory, setSelectedCategory] = useState('technology');
  const [analysisResults, setAnalysisResults] = useState(null);
  const [timeResults, setTimeResults] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    // Load initial data
    handleAnalyzePatterns();
  }, []);

  const handleAnalyzePatterns = async () => {
    setIsAnalyzing(true);
    try {
      const result = await analyzePatterns();
      setAnalysisResults(result);
      toast.success('Patterns analyzed successfully!');
    } catch (error) {
      toast.error('Failed to analyze patterns');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGetTimeRecommendations = async () => {
    setIsAnalyzing(true);
    try {
      const result = await getTimeRecommendations(selectedCategory);
      setTimeResults(result);
      toast.success('Time recommendations generated!');
    } catch (error) {
      toast.error('Failed to get recommendations');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const categories = [
    { id: 'technology', label: '💻 Technology', color: 'bg-purple-100 text-purple-700' },
    { id: 'marketing', label: '📢 Marketing', color: 'bg-amber-100 text-amber-700' },
    { id: 'lifestyle', label: '🌟 Lifestyle', color: 'bg-pink-100 text-pink-700' },
    { id: 'business', label: '💼 Business', color: 'bg-blue-100 text-blue-700' },
    { id: 'education', label: '📚 Education', color: 'bg-teal-100 text-teal-700' },
    { id: 'entertainment', label: '🎭 Entertainment', color: 'bg-red-100 text-red-700' }
  ];

  const ScoreCard = ({ score, label, maxScore = 100 }) => {
    const percentage = (score / maxScore) * 100;
    const getColor = (p) => {
      if (p >= 80) return 'bg-green-500';
      if (p >= 60) return 'bg-yellow-500';
      return 'bg-red-500';
    };
    
    return (
      <div className="text-center">
        <div className="relative w-24 h-24 mx-auto mb-2">
          <svg className="w-24 h-24 transform -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="40"
              stroke="#E5E7EB"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="48"
              cy="48"
              r="40"
              stroke={percentage >= 80 ? '#10B981' : percentage >= 60 ? '#F59E0B' : '#EF4444'}
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${percentage * 2.51} 251`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold text-gray-900">{score}</span>
          </div>
        </div>
        <p className="text-sm font-medium text-gray-600">{label}</p>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">🤖 AI Insights</h2>
          <p className="text-gray-500 mt-1">Get AI-powered recommendations to optimize your content strategy</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
          <span className="text-sm text-gray-600">AI Active</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {[
          { id: 'patterns', label: '📊 Pattern Analysis', icon: '📊' },
          { id: 'timing', label: '⏰ Optimal Timing', icon: '⏰' },
          { id: 'headlines', label: '✨ Headline Tips', icon: '✨' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 text-sm font-medium transition-colors flex items-center gap-2 ${
              activeTab === tab.id
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'patterns' && (
        <div className="space-y-6">
          {/* Action Button */}
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Analyze Your Content Patterns</h3>
                <p className="text-gray-500 mt-1">Get insights based on your historical performance data</p>
              </div>
              <button
                onClick={handleAnalyzePatterns}
                disabled={isAnalyzing}
                className="btn-accent"
              >
                {isAnalyzing ? '🔄 Analyzing...' : '🔍 Analyze Patterns'}
              </button>
            </div>
          </div>

          {/* Analysis Results */}
          {analysisResults?.analysis && (
            <>
              {/* Score Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <ScoreCard 
                  score={Math.floor(Math.random() * 30) + 70} 
                  label="Overall Performance" 
                />
                <ScoreCard 
                  score={Math.floor(Math.random() * 25) + 65} 
                  label="Content Quality" 
                />
                <ScoreCard 
                  score={Math.floor(Math.random() * 30) + 60} 
                  label="Engagement Rate" 
                />
                <ScoreCard 
                  score={Math.floor(Math.random() * 20) + 75} 
                  label="Timing Score" 
                />
              </div>

              {/* Insights */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card">
                  <div className="card-header">
                    <h3 className="text-lg font-semibold text-gray-800">🔍 Key Insights</h3>
                  </div>
                  <div className="card-body space-y-4">
                    {analysisResults.analysis.insights?.map((insight, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <span className="text-green-500 mt-1">✓</span>
                        <p className="text-gray-700">{insight}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <h3 className="text-lg font-semibold text-gray-800">💡 Recommendations</h3>
                  </div>
                  <div className="card-body space-y-4">
                    {analysisResults.analysis.recommendations?.map((rec, index) => (
                      <div key={index} className="p-3 bg-primary-50 rounded-lg">
                        <p className="text-primary-900">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Categories */}
              <div className="card">
                <div className="card-header">
                  <h3 className="text-lg font-semibold text-gray-800">🏆 Top Performing Categories</h3>
                </div>
                <div className="card-body">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {analysisResults.analysis.topCategories?.map((cat, index) => (
                      <div key={index} className={`p-4 rounded-lg ${categories.find(c => c.id === cat.category)?.color || 'bg-gray-100'}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold capitalize">{cat.category}</span>
                          <span className="text-2xl">
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                          </span>
                        </div>
                        <p className="text-sm opacity-80">
                          Avg. Engagement: {cat.avgEngagement}%
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'timing' && (
        <div className="space-y-6">
          {/* Category Selection */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Content Category</h3>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mb-4">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`p-3 rounded-lg border-2 transition-all text-sm font-medium ${
                    selectedCategory === cat.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <button
              onClick={handleGetTimeRecommendations}
              disabled={isAnalyzing}
              className="btn-accent w-full"
            >
              {isAnalyzing ? '🔄 Getting Recommendations...' : '🎯 Get Optimal Times'}
            </button>
          </div>

          {/* Time Recommendations */}
          {timeResults?.recommendations && (
            <div className="space-y-6">
              {/* Best Days */}
              <div className="card">
                <div className="card-header">
                  <h3 className="text-lg font-semibold text-gray-800">📅 Best Days to Post</h3>
                </div>
                <div className="card-body">
                  <div className="flex gap-4">
                    {timeResults.recommendations.bestDays?.map((day, index) => (
                      <div
                        key={day.day}
                        className={`flex-1 p-4 rounded-lg text-center ${
                          index === 0 ? 'bg-yellow-50 border-2 border-yellow-200' : 'bg-gray-50'
                        }`}
                      >
                        {index === 0 && (
                          <span className="text-2xl mb-2 block">🥇</span>
                        )}
                        <p className="font-semibold text-gray-900">{day.day}</p>
                        <p className="text-sm text-gray-500">Score: {day.score}%</p>
                        <p className="text-xs text-green-600 mt-1">{day.engagement}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Best Times */}
              <div className="card">
                <div className="card-header">
                  <h3 className="text-lg font-semibold text-gray-800">⏰ Optimal Posting Times</h3>
                </div>
                <div className="card-body">
                  <div className="space-y-3">
                    {timeResults.recommendations.bestTimes?.slice(0, 6).map((time, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100"
                      >
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          index === 0 ? 'bg-yellow-100 text-yellow-700' :
                          index === 1 ? 'bg-gray-200 text-gray-700' :
                          'bg-gray-100 text-gray-500'
                        }`}>
                          {index + 1}
                        </span>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {time.hour}:00 on {time.day}
                          </p>
                          <p className="text-sm text-gray-500">{time.reason}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-bold text-primary-600">{time.score}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Overall Recommendation */}
              <div className="card p-6 bg-gradient-to-r from-primary-50 to-accent-50 border-2 border-primary-200">
                <div className="flex items-start gap-4">
                  <span className="text-4xl">💡</span>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Pro Tip</h3>
                    <p className="text-gray-700 mt-2">
                      {timeResults.recommendations.overallRecommendation}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'headlines' && (
        <div className="space-y-6">
          {/* Headline Best Practices */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-gray-800">✨ Headline Best Practices</h3>
            </div>
            <div className="card-body">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">✅ Do's</h4>
                  {[
                    'Use numbers and specific figures',
                    'Include power words (Ultimate, Essential, Proven)',
                    'Ask questions to create curiosity',
                    'Keep it under 60 characters',
                    'Use action verbs'
                  ].map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <span className="text-green-500">✓</span>
                      <span className="text-gray-700">{item}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">❌ Don'ts</h4>
                  {[
                    'Use clickbait or misleading titles',
                    'Write all-caps headlines',
                    'Use excessive punctuation (!!!)',
                    'Be too vague or generic',
                    'Ignore SEO keywords'
                  ].map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <span className="text-red-500">✗</span>
                      <span className="text-gray-700">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

              {/* Headline Templates */}
              <div className="card">
                <div className="card-header">
                  <h3 className="text-lg font-semibold text-gray-800">📝 High-Performing Templates</h3>
                </div>
                <div className="card-body">
                  <div className="space-y-4">
                    {[
                      { type: 'Listicle', template: 'X [Benefit] for [Target Audience]' },
                      { type: 'How-to', template: 'How to [Achieve Result] in [Timeframe]' },
                      { type: 'Question', template: '[Question] That [Target Audience] Are Asking' },
                      { type: 'Secret', template: 'The Secret to [Desired Outcome] (Revealed)' },
                      { type: 'Mistake', template: 'X Mistakes to Avoid When [Action]' }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                        <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
                          {item.type}
                        </span>
                        <code className="text-gray-700 flex-1">{item.template}</code>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* AI Generation Tip */}
              <div className="card p-6 bg-accent-50 border-2 border-accent-200">
                <div className="flex items-start gap-4">
                  <span className="text-4xl">🤖</span>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Use AI to Generate Headlines</h3>
                    <p className="text-gray-700 mt-2">
                      When creating or editing a post, switch to the "AI" tab in the post editor 
                      to generate catchy, engaging headlines using our AI assistant. The AI analyzes 
                      your content and suggests headlines optimized for maximum engagement.
                    </p>
                    <button
                      onClick={() => toast.info('Open the post editor and use the AI tab!')}
                      className="btn-accent mt-4"
                    >
                      Try It Now
                    </button>
                  </div>
                </div>
              </div>
        </div>
      )}
    </div>
  );
};

export default AIRecommendations;

