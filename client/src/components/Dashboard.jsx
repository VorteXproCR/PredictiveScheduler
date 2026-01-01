import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { toast } from 'react-toastify';

const Dashboard = ({ onEditPost }) => {
  const { posts, fetchPosts, fetchAnalytics, analytics, loading } = useApp();
  const [stats, setStats] = useState({
    totalPosts: 0,
    published: 0,
    scheduled: 0,
    totalViews: 0
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchPosts();
        await fetchAnalytics();
      } catch (error) {
        toast.error('Failed to load dashboard data');
      }
    };
    loadData();
  }, [fetchPosts, fetchAnalytics]);

  useEffect(() => {
    if (posts.length > 0) {
      setStats({
        totalPosts: posts.length,
        published: posts.filter(p => p.status === 'published').length,
        scheduled: posts.filter(p => p.status === 'scheduled').length,
        totalViews: posts.reduce((sum, p) => sum + (p.metrics?.views || 0), 0)
      });
    }
  }, [posts]);

  const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const StatCard = ({ title, value, icon, color, trend }) => (
    <div className="card p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{formatNumber(value)}</p>
          {trend && (
            <p className={`text-sm mt-2 ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% from last month
            </p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  const topPosts = posts
    .filter(p => p.status === 'published' && p.metrics)
    .sort((a, b) => (b.metrics?.views || 0) - (a.metrics?.views || 0))
    .slice(0, 5);

  const recentPosts = [...posts]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const getStatusBadge = (status) => {
    const badges = {
      published: 'badge-success',
      scheduled: 'badge-primary',
      draft: 'badge-gray',
      archived: 'badge-warning'
    };
    return badges[status] || 'badge-gray';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Posts"
          value={stats.totalPosts}
          icon="📝"
          color="bg-blue-100"
          trend={12}
        />
        <StatCard
          title="Published"
          value={stats.published}
          icon="✅"
          color="bg-green-100"
          trend={8}
        />
        <StatCard
          title="Scheduled"
          value={stats.scheduled}
          icon="📅"
          color="bg-purple-100"
          trend={15}
        />
        <StatCard
          title="Total Views"
          value={stats.totalViews}
          icon="👁️"
          color="bg-yellow-100"
          trend={23}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Performing Posts */}
        <div className="lg:col-span-2 card">
          <div className="card-header flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">Top Performing Posts</h3>
            <button 
              onClick={() => onEditPost && onEditPost(topPosts[0])}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              View All
            </button>
          </div>
          <div className="card-body">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="skeleton h-16 w-full"></div>
                ))}
              </div>
            ) : topPosts.length > 0 ? (
              <div className="space-y-4">
                {topPosts.map((post, index) => (
                  <div 
                    key={post.id} 
                    className="flex items-center gap-4 p-4 rounded-lg hover:bg-gray-50 
                             cursor-pointer transition-colors"
                    onClick={() => onEditPost && onEditPost(post)}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center 
                                   text-sm font-bold ${
                      index === 0 ? 'bg-yellow-100 text-yellow-700' :
                      index === 1 ? 'bg-gray-100 text-gray-700' :
                      index === 2 ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-50 text-gray-500'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{post.title}</p>
                      <p className="text-sm text-gray-500">{post.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatNumber(post.metrics?.views || 0)} views
                      </p>
                      <p className="text-sm text-gray-500">
                        {((post.metrics?.clicks || 0) / (post.metrics?.views || 1) * 100).toFixed(1)}% CTR
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <span className="text-4xl mb-4 block">📊</span>
                <p>No published posts yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-800">Recent Posts</h3>
          </div>
          <div className="card-body">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="skeleton h-12 w-full"></div>
                ))}
              </div>
            ) : recentPosts.length > 0 ? (
              <div className="space-y-3">
                {recentPosts.map((post) => (
                  <div 
                    key={post.id}
                    className="flex items-center justify-between p-3 rounded-lg 
                             hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => onEditPost && onEditPost(post)}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-2 h-2 rounded-full ${
                        post.status === 'published' ? 'bg-green-500' :
                        post.status === 'scheduled' ? 'bg-blue-500' :
                        'bg-gray-400'
                      }`}></div>
                      <span className="text-sm font-medium text-gray-900 truncate 
                                     flex-1 min-w-0">
                        {post.title}
                      </span>
                    </div>
                    <span className={`ml-2 ${getStatusBadge(post.status)}`}>
                      {post.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <span className="text-4xl mb-4 block">📝</span>
                <p>No posts yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-800">Quick Actions</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button 
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 
                       transition-colors text-center group"
              onClick={() => toast.info('Create new post feature coming soon!')}
            >
              <span className="text-3xl mb-2 block group-hover:scale-110 transition-transform">✨</span>
              <span className="text-sm font-medium text-gray-700">New Post</span>
            </button>
            <button 
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 
                       transition-colors text-center group"
              onClick={() => toast.info('Analytics feature coming soon!')}
            >
              <span className="text-3xl mb-2 block group-hover:scale-110 transition-transform">📈</span>
              <span className="text-sm font-medium text-gray-700">View Analytics</span>
            </button>
            <button 
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 
                       transition-colors text-center group"
              onClick={() => toast.info('Export feature coming soon!')}
            >
              <span className="text-3xl mb-2 block group-hover:scale-110 transition-transform">📤</span>
              <span className="text-sm font-medium text-gray-700">Export Data</span>
            </button>
            <button 
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 
                       transition-colors text-center group"
              onClick={() => toast.info('AI recommendations coming soon!')}
            >
              <span className="text-3xl mb-2 block group-hover:scale-110 transition-transform">🤖</span>
              <span className="text-sm font-medium text-gray-700">AI Insights</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

