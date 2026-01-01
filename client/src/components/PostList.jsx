import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { toast } from 'react-toastify';

const PostList = ({ onEditPost }) => {
  const { posts, fetchPosts, deletePost, exportPosts, loading, filters, updateFilters } = useApp();
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts, filters]);

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await deletePost(id);
        toast.success('Post deleted successfully');
      } catch (error) {
        toast.error('Failed to delete post');
      }
    }
  };

  const handleExport = async () => {
    try {
      await exportPosts('csv');
      toast.success('Posts exported successfully');
    } catch (error) {
      toast.error('Failed to export posts');
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const sortedPosts = [...posts].sort((a, b) => {
    let aVal = a[sortBy];
    let bVal = b[sortBy];

    if (sortBy === 'createdAt' || sortBy === 'scheduledDate' || sortBy === 'publishedDate') {
      aVal = aVal ? new Date(aVal).getTime() : 0;
      bVal = bVal ? new Date(bVal).getTime() : 0;
    }

    if (sortOrder === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });

  const getStatusBadge = (status) => {
    const badges = {
      published: 'badge-success',
      scheduled: 'badge-primary',
      draft: 'badge-gray',
      archived: 'badge-warning'
    };
    return badges[status] || 'badge-gray';
  };

  const categories = ['technology', 'marketing', 'lifestyle', 'business', 'education', 'entertainment'];
  const statuses = ['published', 'scheduled', 'draft', 'archived'];

  const PostCard = ({ post }) => (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <span className={`badge ${getStatusBadge(post.status)} capitalize`}>
            {post.status}
          </span>
          <span className="badge badge-gray capitalize">{post.category}</span>
        </div>
        
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{post.title}</h3>
        
        {post.subjectLine && (
          <p className="text-sm text-gray-500 mb-3 line-clamp-2">{post.subjectLine}</p>
        )}
        
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <span>📅 {post.scheduledDate 
            ? new Date(post.scheduledDate).toLocaleDateString() 
            : 'Not scheduled'}</span>
          {post.publishedDate && (
            <span>✅ {new Date(post.publishedDate).toLocaleDateString()}</span>
          )}
        </div>
        
        {post.metrics && (
          <div className="grid grid-cols-3 gap-2 p-3 bg-gray-50 rounded-lg mb-4">
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900">
                {(post.metrics.views || 0).toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">Views</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900">
                {(post.metrics.clicks || 0).toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">Clicks</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900">
                {(post.metrics.shares || 0).toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">Shares</p>
            </div>
          </div>
        )}
        
        <div className="flex gap-2">
          <button
            onClick={() => onEditPost && onEditPost(post)}
            className="btn-secondary flex-1 text-sm"
          >
            Edit
          </button>
          <button
            onClick={() => handleDelete(post.id, post.title)}
            className="btn-secondary text-red-600 hover:bg-red-50 text-sm"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );

  const PostRow = ({ post }) => (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <span className={`w-2 h-2 rounded-full ${
            post.status === 'published' ? 'bg-green-500' :
            post.status === 'scheduled' ? 'bg-blue-500' :
            'bg-gray-400'
          }`}></span>
          <span className="font-medium text-gray-900 truncate max-w-xs">
            {post.title}
          </span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className={`badge ${getStatusBadge(post.status)} capitalize`}>
          {post.status}
        </span>
      </td>
      <td className="px-6 py-4">
        <span className="badge badge-gray capitalize">{post.category}</span>
      </td>
      <td className="px-6 py-4 text-sm text-gray-500">
        {post.scheduledDate 
          ? new Date(post.scheduledDate).toLocaleDateString() 
          : '-'}
      </td>
      <td className="px-6 py-4 text-sm text-gray-500">
        {post.publishedDate 
          ? new Date(post.publishedDate).toLocaleDateString() 
          : '-'}
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEditPost && onEditPost(post)}
            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 
                     rounded-lg transition-colors"
            title="Edit"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => handleDelete(post.id, post.title)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 
                     rounded-lg transition-colors"
            title="Delete"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="Search posts..."
              value={filters.search || ''}
              onChange={(e) => updateFilters({ search: e.target.value })}
              className="input"
            />
          </div>

          {/* Category filter */}
          <select
            value={filters.category || ''}
            onChange={(e) => updateFilters({ category: e.target.value })}
            className="input w-auto"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat} className="capitalize">{cat}</option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={filters.status || ''}
            onChange={(e) => updateFilters({ status: e.target.value })}
            className="input w-auto"
          >
            <option value="">All Statuses</option>
            {statuses.map(status => (
              <option key={status} value={status} className="capitalize">{status}</option>
            ))}
          </select>

          {/* Export button */}
          <button onClick={handleExport} className="btn-secondary">
            📤 Export CSV
          </button>
        </div>
      </div>

      {/* View toggle and sort */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'grid' ? 'bg-primary-100 text-primary-600' : 'text-gray-400 hover:bg-gray-100'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'list' ? 'bg-primary-100 text-primary-600' : 'text-gray-400 hover:bg-gray-100'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </button>
        </div>

        <span className="text-sm text-gray-500">
          {posts.length} posts
        </span>
      </div>

      {/* Posts display */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="card p-4">
              <div className="skeleton h-6 w-3/4 mb-3"></div>
              <div className="skeleton h-4 w-full mb-2"></div>
              <div className="skeleton h-4 w-2/3 mb-4"></div>
              <div className="skeleton h-12 w-full"></div>
            </div>
          ))}
        </div>
      ) : sortedPosts.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedPosts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase 
                               tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('title')}
                    >
                      Title {sortBy === 'title' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase 
                               tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('scheduledDate')}
                    >
                      Scheduled {sortBy === 'scheduledDate' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase 
                               tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('publishedDate')}
                    >
                      Published {sortBy === 'publishedDate' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sortedPosts.map(post => (
                    <PostRow key={post.id} post={post} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <div className="card p-12 text-center">
          <span className="text-5xl mb-4 block">📝</span>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No posts found</h3>
          <p className="text-gray-500 mb-4">Get started by creating your first post</p>
          <button 
            onClick={() => toast.info('Use the "New Post" button to create a post')}
            className="btn-primary"
          >
            Create Post
          </button>
        </div>
      )}
    </div>
  );
};

export default PostList;

