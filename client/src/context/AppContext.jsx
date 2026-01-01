import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { postsAPI, analyticsAPI, aiAPI } from '../services/api';

const AppContext = createContext(null);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  // State for posts
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // State for filters
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    startDate: '',
    endDate: '',
    search: ''
  });

  // State for analytics
  const [analytics, setAnalytics] = useState({
    engagement: null,
    patterns: null,
    loading: false
  });

  // State for AI recommendations
  const [aiRecommendations, setAIRecommendations] = useState({
    timeRecommendations: null,
    headlines: [],
    loading: false
  });

  // Fetch posts
  const fetchPosts = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await postsAPI.getAll({ ...filters, ...params });
      setPosts(response.data);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Fetch single post
  const fetchPost = useCallback(async (id) => {
    setLoading(true);
    try {
      const response = await postsAPI.getById(id);
      setSelectedPost(response.data);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Create post
  const createPost = useCallback(async (postData) => {
    setLoading(true);
    try {
      const response = await postsAPI.create(postData);
      setPosts(prev => [response.data, ...prev]);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update post
  const updatePost = useCallback(async (id, postData) => {
    setLoading(true);
    try {
      const response = await postsAPI.update(id, postData);
      setPosts(prev => prev.map(post => 
        post.id === id ? response.data : post
      ));
      if (selectedPost?.id === id) {
        setSelectedPost(response.data);
      }
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [selectedPost]);

  // Schedule post
  const schedulePost = useCallback(async (id, scheduledDate) => {
    setLoading(true);
    try {
      const response = await postsAPI.schedule(id, scheduledDate);
      setPosts(prev => prev.map(post => 
        post.id === id ? response.data : post
      ));
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Publish post
  const publishPost = useCallback(async (id) => {
    setLoading(true);
    try {
      const response = await postsAPI.publish(id);
      setPosts(prev => prev.map(post => 
        post.id === id ? response.data : post
      ));
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete post
  const deletePost = useCallback(async (id) => {
    setLoading(true);
    try {
      await postsAPI.delete(id);
      setPosts(prev => prev.filter(post => post.id !== id));
      if (selectedPost?.id === id) {
        setSelectedPost(null);
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [selectedPost]);

  // Fetch analytics
  const fetchAnalytics = useCallback(async (params = {}) => {
    setAnalytics(prev => ({ ...prev, loading: true }));
    try {
      const response = await analyticsAPI.getEngagement(params);
      setAnalytics(prev => ({
        ...prev,
        engagement: response.data,
        loading: false
      }));
      return response.data;
    } catch (err) {
      setError(err.message);
      setAnalytics(prev => ({ ...prev, loading: false }));
      throw err;
    }
  }, []);

  // Fetch patterns
  const fetchPatterns = useCallback(async (params = {}) => {
    try {
      const response = await analyticsAPI.getPatterns(params);
      setAnalytics(prev => ({
        ...prev,
        patterns: response.data,
        loading: false
      }));
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Export posts
  const exportPosts = useCallback(async (format = 'csv') => {
    try {
      const response = await analyticsAPI.exportPosts(format);
      
      // Create download link for CSV
      if (format === 'csv') {
        const blob = new Blob([response.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `posts_export_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
      
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // AI: Get time recommendations
  const getTimeRecommendations = useCallback(async (category, contentType) => {
    setAIRecommendations(prev => ({ ...prev, loading: true }));
    try {
      const response = await aiAPI.recommendTime({ category, contentType });
      setAIRecommendations(prev => ({
        ...prev,
        timeRecommendations: response.data,
        loading: false
      }));
      return response.data;
    } catch (err) {
      setError(err.message);
      setAIRecommendations(prev => ({ ...prev, loading: false }));
      throw err;
    }
  }, []);

  // AI: Generate headlines
  const generateHeadlines = useCallback(async (content, category, context = {}) => {
    setAIRecommendations(prev => ({ ...prev, loading: true }));
    try {
      const response = await aiAPI.generateHeadline({ content, category, context });
      setAIRecommendations(prev => ({
        ...prev,
        headlines: response.data.headlines,
        loading: false
      }));
      return response.data;
    } catch (err) {
      setError(err.message);
      setAIRecommendations(prev => ({ ...prev, loading: false }));
      throw err;
    }
  }, []);

  // AI: Analyze patterns
  const analyzePatterns = useCallback(async (startDate, endDate) => {
    try {
      const response = await aiAPI.analyzePatterns({ startDate, endDate });
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Reset filters
  const resetFilters = useCallback(() => {
    setFilters({
      status: '',
      category: '',
      startDate: '',
      endDate: '',
      search: ''
    });
  }, []);

  // Update filters
  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  // Context value
  const value = {
    // State
    posts,
    selectedPost,
    loading,
    error,
    filters,
    analytics,
    aiRecommendations,
    
    // Actions
    fetchPosts,
    fetchPost,
    createPost,
    updatePost,
    schedulePost,
    publishPost,
    deletePost,
    fetchAnalytics,
    fetchPatterns,
    exportPosts,
    
    // AI Actions
    getTimeRecommendations,
    generateHeadlines,
    analyzePatterns,
    
    // Filter Actions
    updateFilters,
    resetFilters,
    clearError,
    
    // Setters
    setSelectedPost,
    setFilters
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;

