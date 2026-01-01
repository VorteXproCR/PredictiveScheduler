import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { useApp } from '../context/AppContext';
import { toast } from 'react-toastify';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const EngagementChart = () => {
  const { analytics, fetchAnalytics, fetchPatterns, loading } = useApp();
  const [chartType, setChartType] = useState('engagement');
  const [timeRange, setTimeRange] = useState('30');

  useEffect(() => {
    const loadData = async () => {
      try {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(timeRange));
        
        await fetchAnalytics({ startDate: startDate.toISOString(), endDate: endDate.toISOString() });
        await fetchPatterns();
      } catch (error) {
        toast.error('Failed to load analytics');
      }
    };
    loadData();
  }, [fetchAnalytics, fetchPatterns, timeRange]);

  const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  // Engagement over time chart data
  const engagementData = {
    labels: analytics.engagement?.engagementOverTime?.map(d => d._id) || [],
    datasets: [
      {
        label: 'Views',
        data: analytics.engagement?.engagementOverTime?.map(d => d.views) || [],
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4
      },
      {
        label: 'Clicks',
        data: analytics.engagement?.engagementOverTime?.map(d => d.clicks) || [],
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4
      },
      {
        label: 'Shares',
        data: analytics.engagement?.engagementOverTime?.map(d => d.shares) || [],
        borderColor: '#F59E0B',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  // Category performance chart data
  const categoryData = {
    labels: analytics.engagement?.categoryPerformance?.map(c => c._id) || [],
    datasets: [
      {
        label: 'Views by Category',
        data: analytics.engagement?.categoryPerformance?.map(c => c.totalViews) || [],
        backgroundColor: [
          'rgba(139, 92, 246, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(99, 102, 241, 0.8)',
          'rgba(20, 184, 166, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ]
      }
    ]
  };

  // Time distribution chart data
  const timeData = {
    labels: analytics.engagement?.timeAnalysis?.map(t => {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      return `${days[t._id?.dayOfWeek - 1] || 'N/A'} ${t._id?.hour || 0}:00`;
    }) || [],
    datasets: [
      {
        label: 'Engagement Rate',
        data: analytics.engagement?.timeAnalysis?.map(t => t.engagementRate) || [],
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: '#3B82F6',
        borderWidth: 1
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right'
      }
    }
  };

  // Stats cards
  const stats = analytics.engagement?.overview || {};
  const StatCard = ({ title, value, icon, color, subtext }) => (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatNumber(value)}</p>
          {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
        </div>
        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header with filters */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
          <p className="text-gray-500 mt-1">Track your content performance and engagement metrics</p>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="input w-auto"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Impressions"
          value={stats.totalImpressions || 0}
          icon="👁️"
          color="bg-blue-100"
          subtext="Across all channels"
        />
        <StatCard
          title="Total Views"
          value={stats.totalViews || 0}
          icon="📖"
          color="bg-green-100"
          subtext="Unique page views"
        />
        <StatCard
          title="Total Clicks"
          value={stats.totalClicks || 0}
          icon="👆"
          color="bg-purple-100"
          subtext={`${((stats.totalClicks / (stats.totalViews || 1)) * 100).toFixed(1)}% CTR`}
        />
        <StatCard
          title="Total Shares"
          value={stats.totalShares || 0}
          icon="🔄"
          color="bg-amber-100"
          subtext="Social shares"
        />
      </div>

      {/* Chart Type Selector */}
      <div className="flex gap-2">
        {[
          { id: 'engagement', label: '📈 Engagement Over Time' },
          { id: 'category', label: '📊 Category Performance' },
          { id: 'time', label: '⏰ Time Distribution' }
        ].map(type => (
          <button
            key={type.id}
            onClick={() => setChartType(type.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              chartType === type.id
                ? 'bg-primary-100 text-primary-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {type.label}
          </button>
        ))}
      </div>

      {/* Main Chart */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-800">
            {chartType === 'engagement' && '📈 Engagement Metrics Over Time'}
            {chartType === 'category' && '📊 Content Performance by Category'}
            {chartType === 'time' && '⏰ Engagement by Day and Time'}
          </h3>
        </div>
        <div className="card-body">
          {loading ? (
            <div className="h-80 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="h-80">
              {chartType === 'engagement' && (
                <Line data={engagementData} options={chartOptions} />
              )}
              {chartType === 'category' && (
                <Bar data={categoryData} options={chartOptions} />
              )}
              {chartType === 'time' && (
                <Bar data={timeData} options={chartOptions} />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Secondary Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engagement Rate Distribution */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-800">📊 Engagement Breakdown</h3>
          </div>
          <div className="card-body">
            <div className="h-64">
              <Doughnut
                data={{
                  labels: ['Views', 'Clicks', 'Shares', 'Likes', 'Comments'],
                  datasets: [{
                    data: [
                      stats.totalViews || 0,
                      stats.totalClicks || 0,
                      stats.totalShares || 0,
                      stats.totalLikes || 0,
                      stats.totalComments || 0
                    ],
                    backgroundColor: [
                      'rgba(59, 130, 246, 0.8)',
                      'rgba(16, 185, 129, 0.8)',
                      'rgba(245, 158, 11, 0.8)',
                      'rgba(139, 92, 246, 0.8)',
                      'rgba(236, 72, 153, 0.8)'
                    ]
                  }]
                }}
                options={doughnutOptions}
              />
            </div>
          </div>
        </div>

        {/* Top Performing Content */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-800">🏆 Top Performing Categories</h3>
          </div>
          <div className="card-body">
            {analytics.engagement?.categoryPerformance?.slice(0, 5).map((cat, index) => (
              <div key={cat._id} className="flex items-center gap-4 mb-4 last:mb-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                  index === 0 ? 'bg-yellow-100 text-yellow-700' :
                  index === 1 ? 'bg-gray-100 text-gray-700' :
                  index === 2 ? 'bg-orange-100 text-orange-700' :
                  'bg-gray-50 text-gray-500'
                }`}>
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 capitalize">{cat._id}</p>
                  <p className="text-sm text-gray-500">
                    {formatNumber(cat.totalViews)} views • {formatNumber(cat.totalClicks)} clicks
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {(cat.avgEngagement || 0).toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500">Avg. Engagement</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Insights */}
      {analytics.patterns?.patterns?.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-800">💡 Performance Insights</h3>
          </div>
          <div className="card-body">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analytics.patterns.patterns.map((insight, index) => (
                <div key={index} className="p-4 bg-primary-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <span className="text-xl">💡</span>
                    <div>
                      <p className="font-medium text-primary-900">{insight.message}</p>
                      <p className="text-sm text-primary-700 mt-1">{insight.recommendation}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EngagementChart;

