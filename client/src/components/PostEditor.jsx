import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import aiService from '../services/aiService';
import { toast } from 'react-toastify';

const PostEditor = ({ post, onClose, onSave }) => {
  const { createPost, updatePost, generateHeadlines, aiRecommendations, loading } = useApp();
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    subjectLine: '',
    category: 'technology',
    status: 'draft',
    scheduledDate: '',
    tags: []
  });
  
  const [tagInput, setTagInput] = useState('');
  const [isGeneratingHeadlines, setIsGeneratingHeadlines] = useState(false);
  const [showHeadlineSuggestions, setShowHeadlineSuggestions] = useState(false);
  const [activeTab, setActiveTab] = useState('editor');

  useEffect(() => {
    if (post) {
      setFormData({
        title: post.title || '',
        content: post.content || '',
        subjectLine: post.subjectLine || '',
        category: post.category || 'technology',
        status: post.status || 'draft',
        scheduledDate: post.scheduledDate 
          ? new Date(post.scheduledDate).toISOString().slice(0, 16) 
          : '',
        tags: post.tags || []
      });
    }
  }, [post]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim().toLowerCase())) {
        setFormData(prev => ({
          ...prev,
          tags: [...prev.tags, tagInput.trim().toLowerCase()]
        }));
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleGenerateHeadlines = async () => {
    if (!formData.content) {
      toast.warning('Please add some content first');
      return;
    }

    setIsGeneratingHeadlines(true);
    setShowHeadlineSuggestions(true);
    
    try {
      await generateHeadlines(formData.content, formData.category, {
        title: formData.title
      });
      toast.success('Headlines generated!');
    } catch (error) {
      toast.error('Failed to generate headlines');
    } finally {
      setIsGeneratingHeadlines(false);
    }
  };

  const handleApplyHeadline = (headline) => {
    setFormData(prev => ({
      ...prev,
      subjectLine: headline.text
    }));
    toast.success('Headline applied!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.content) {
      toast.error('Title and content are required');
      return;
    }

    try {
      const postData = {
        ...formData,
        scheduledDate: formData.scheduledDate ? new Date(formData.scheduledDate) : null
      };

      if (post) {
        await updatePost(post.id, postData);
      } else {
        await createPost(postData);
      }

      onSave();
    } catch (error) {
      toast.error(post ? 'Failed to update post' : 'Failed to create post');
    }
  };

  const categories = [
    { value: 'technology', label: '💻 Technology', color: 'bg-purple-100 text-purple-700' },
    { value: 'marketing', label: '📢 Marketing', color: 'bg-amber-100 text-amber-700' },
    { value: 'lifestyle', label: '🌟 Lifestyle', color: 'bg-pink-100 text-pink-700' },
    { value: 'business', label: '💼 Business', color: 'bg-blue-100 text-blue-700' },
    { value: 'education', label: '📚 Education', color: 'bg-teal-100 text-teal-700' },
    { value: 'entertainment', label: '🎭 Entertainment', color: 'bg-red-100 text-red-700' },
    { value: 'other', label: '📁 Other', color: 'bg-gray-100 text-gray-700' }
  ];

  return (
    <>
      <div className="modal-backdrop" onClick={onClose}></div>
      <div className="modal-content w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {post ? 'Edit Post' : 'Create New Post'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          {['editor', 'schedule', 'ai'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              {tab === 'ai' && (
                <span className="ml-2 text-xs bg-accent-100 text-accent-700 px-2 py-0.5 rounded-full">
                  AI
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          {activeTab === 'editor' && (
            <form id="post-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div>
                <label className="label">Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter post title..."
                  className="input text-lg font-medium"
                  required
                />
              </div>

              {/* Subject Line */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="label">Subject Line</label>
                  <button
                    type="button"
                    onClick={handleGenerateHeadlines}
                    disabled={isGeneratingHeadlines || !formData.content}
                    className="text-sm text-accent-600 hover:text-accent-700 disabled:opacity-50"
                  >
                    {isGeneratingHeadlines ? 'Generating...' : '✨ Generate with AI'}
                  </button>
                </div>
                <input
                  type="text"
                  name="subjectLine"
                  value={formData.subjectLine}
                  onChange={handleChange}
                  placeholder="Enter subject line for emails/newsletters..."
                  className="input"
                />
              </div>

              {/* Category */}
              <div>
                <label className="label">Category</label>
                <div className="grid grid-cols-4 gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, category: cat.value }))}
                      className={`p-3 rounded-lg border-2 transition-all text-sm font-medium ${
                        formData.category === cat.value
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Content */}
              <div>
                <label className="label">Content *</label>
                <textarea
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  placeholder="Write your post content here..."
                  className="input min-h-[300px] font-mono text-sm"
                  required
                />
                <div className="flex items-center justify-between mt-2 text-sm text-gray-500">
                  <span>
                    {formData.content.split(/\s+/).filter(Boolean).length} words
                  </span>
                  <span>
                    ~{Math.ceil(formData.content.split(/\s+/).filter(Boolean).length / 200)} min read
                  </span>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="label">Tags</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.tags.map(tag => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 
                               text-gray-700 rounded-full text-sm"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="Type a tag and press Enter..."
                  className="input"
                />
              </div>
            </form>
          )}

          {activeTab === 'schedule' && (
            <div className="space-y-6">
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Scheduling Options</h3>
                
                {/* Status */}
                <div className="mb-6">
                  <label className="label">Post Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="input"
                  >
                    <option value="draft">📝 Draft</option>
                    <option value="scheduled">📅 Schedule for Later</option>
                    <option value="published">🚀 Publish Now</option>
                  </select>
                </div>

                {/* Schedule Date */}
                {formData.status === 'scheduled' && (
                  <div className="mb-6">
                    <label className="label">Schedule Date & Time</label>
                    <input
                      type="datetime-local"
                      name="scheduledDate"
                      value={formData.scheduledDate}
                      onChange={handleChange}
                      className="input"
                      min={new Date().toISOString().slice(0, 16)}
                    />
                    <p className="text-sm text-gray-500 mt-2">
                      💡 Pro tip: Check the AI tab for optimal posting times
                    </p>
                  </div>
                )}

                {/* Preview */}
                <div className="border-t border-gray-200 pt-6">
                  <h4 className="font-medium text-gray-900 mb-3">Schedule Preview</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${
                        formData.status === 'published' ? 'bg-green-500' :
                        formData.status === 'scheduled' ? 'bg-blue-500' :
                        'bg-gray-400'
                      }`}></div>
                      <div>
                        <p className="font-medium text-gray-900">{formData.title || 'Untitled Post'}</p>
                        <p className="text-sm text-gray-500">
                          {formData.status === 'published' && 'Will be published immediately'}
                          {formData.status === 'scheduled' && formData.scheduledDate && 
                            `Will be published on ${new Date(formData.scheduledDate).toLocaleString()}`}
                          {formData.status === 'draft' && 'Saved as draft'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="space-y-6">
              {/* AI Headline Generator */}
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  ✨ AI Headline Generator
                </h3>
                
                <p className="text-gray-600 mb-4">
                  Generate engaging, click-worthy headlines using AI based on your content.
                </p>

                {!formData.content ? (
                  <div className="text-center py-8 bg-gray-50 rounded-lg">
                    <span className="text-4xl mb-3 block">📝</span>
                    <p className="text-gray-500">Add content in the Editor tab to generate headlines</p>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={handleGenerateHeadlines}
                      disabled={isGeneratingHeadlines}
                      className="btn-accent w-full mb-4"
                    >
                      {isGeneratingHeadlines ? '🤖 Generating...' : '🎯 Generate Headlines'}
                    </button>

                    {showHeadlineSuggestions && aiRecommendations.headlines?.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="font-medium text-gray-700">Suggested Headlines:</h4>
                        {aiRecommendations.headlines.map((headline, index) => (
                          <div
                            key={index}
                            className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 
                                     transition-colors cursor-pointer group"
                            onClick={() => handleApplyHeadline(headline)}
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium text-gray-900 group-hover:text-primary-600">
                                  {headline.text}
                                </p>
                                <span className="text-xs text-gray-500 capitalize">
                                  Type: {headline.type}
                                </span>
                              </div>
                              <span className="text-sm text-primary-600 opacity-0 group-hover:opacity-100">
                                Click to apply →
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* AI Tips */}
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">💡 Content Tips</h3>
                <div className="space-y-3">
                  {[
                    'Use numbers in headlines (e.g., "10 Ways to...")',
                    'Keep headlines under 60 characters',
                    'Ask questions to engage readers',
                    'Use action verbs for better CTR',
                    'Include power words like "Ultimate", "Essential", "Proven"'
                  ].map((tip, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <span className="text-green-500">✓</span>
                      <span className="text-gray-700">{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
          >
            Cancel
          </button>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                const draftData = {
                  ...formData,
                  status: 'draft',
                  scheduledDate: null
                };
                if (post) {
                  updatePost(post.id, draftData).then(() => {
                    toast.success('Saved as draft');
                    onClose();
                  });
                } else {
                  createPost(draftData).then(() => {
                    toast.success('Saved as draft');
                    onClose();
                  });
                }
              }}
              className="btn-secondary"
            >
              💾 Save as Draft
            </button>
            <button
              type="submit"
              form="post-form"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : post ? 'Update Post' : 'Create Post'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default PostEditor;

