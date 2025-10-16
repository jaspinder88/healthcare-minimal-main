import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BarChart3, TrendingUp, Calendar, Download } from 'lucide-react';
import { analyticsAPI } from '../services/api';

const Analytics = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    from: '2024-01-01',
    to: new Date().toISOString().split('T')[0]
  });
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange, limit]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const response = await analyticsAPI.getTopDrugs({
        from: dateRange.from,
        to: dateRange.to,
        limit: limit
      });
      setAnalytics(response.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateRangeChange = (field, value) => {
    setDateRange(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-1">
            {user?.role === 'admin' 
              ? 'System-wide prescription analytics and trends'
              : user?.role === 'physician'
              ? 'Your prescription analytics and patient insights'
              : 'Your prescription history and health insights'
            }
          </p>
        </div>
        
        <button className="btn-secondary flex items-center">
          <Download className="h-5 w-5 mr-2" />
          Export Report
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="date"
                value={dateRange.from}
                onChange={(e) => handleDateRangeChange('from', e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="date"
                value={dateRange.to}
                onChange={(e) => handleDateRangeChange('to', e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Limit Results</label>
            <select
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value))}
              className="input-field"
            >
              <option value={5}>Top 5</option>
              <option value={10}>Top 10</option>
              <option value={20}>Top 20</option>
              <option value={50}>Top 50</option>
            </select>
          </div>
        </div>
      </div>

      {/* Top Prescribed Drugs */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Top Prescribed Drugs</h3>
          <div className="flex items-center text-sm text-gray-500">
            <BarChart3 className="h-4 w-4 mr-1" />
            {dateRange.from} to {dateRange.to}
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center justify-between mb-2">
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-4 bg-gray-200 rounded w-16"></div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2"></div>
              </div>
            ))}
          </div>
        ) : analytics?.drugs?.length > 0 ? (
          <div className="space-y-4">
            {analytics.drugs.map((drug, index) => {
              const maxTotal = Math.max(...analytics.drugs.map(d => d.total));
              const percentage = (drug.total / maxTotal) * 100;
              
              return (
                <div key={drug.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <span className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-semibold mr-3">
                        {index + 1}
                      </span>
                      <div>
                        <h4 className="font-medium text-gray-900">{drug.name}</h4>
                        <p className="text-sm text-gray-500">Drug ID: {drug.id}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{drug.total.toLocaleString()}</p>
                      <p className="text-sm text-gray-500">prescriptions</p>
                    </div>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <BarChart3 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
            <p className="text-gray-500">
              No prescription data found for the selected date range.
            </p>
          </div>
        )}
      </div>

      {/* Summary Statistics */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card text-center">
            <div className="p-4">
              <TrendingUp className="h-8 w-8 text-primary-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {analytics.drugs?.length || 0}
              </p>
              <p className="text-sm text-gray-600">Unique Drugs</p>
            </div>
          </div>
          
          <div className="card text-center">
            <div className="p-4">
              <BarChart3 className="h-8 w-8 text-success-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {analytics.drugs?.reduce((sum, drug) => sum + drug.total, 0) || 0}
              </p>
              <p className="text-sm text-gray-600">Total Prescriptions</p>
            </div>
          </div>
          
          <div className="card text-center">
            <div className="p-4">
              <Calendar className="h-8 w-8 text-warning-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {Math.ceil((new Date(dateRange.to) - new Date(dateRange.from)) / (1000 * 60 * 60 * 24))}
              </p>
              <p className="text-sm text-gray-600">Days Period</p>
            </div>
          </div>
        </div>
      )}

      {/* Insights Panel */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Insights</h3>
        <div className="space-y-3">
          {analytics?.drugs?.length > 0 && (
            <>
              <div className="flex items-start p-3 bg-primary-50 rounded-lg">
                <TrendingUp className="h-5 w-5 text-primary-600 mr-3 mt-0.5" />
                <div>
                  <p className="font-medium text-primary-900">Most Prescribed</p>
                  <p className="text-sm text-primary-700">
                    <strong>{analytics.drugs[0].name}</strong> is the most prescribed drug with {analytics.drugs[0].total} prescriptions.
                  </p>
                </div>
              </div>
              
              {analytics.drugs.length > 1 && (
                <div className="flex items-start p-3 bg-gray-50 rounded-lg">
                  <BarChart3 className="h-5 w-5 text-gray-600 mr-3 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Usage Distribution</p>
                    <p className="text-sm text-gray-600">
                      The top drug represents {((analytics.drugs[0].total / analytics.drugs.reduce((sum, drug) => sum + drug.total, 0)) * 100).toFixed(1)}% of all prescriptions in this period.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;