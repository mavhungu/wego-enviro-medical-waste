import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Area, AreaChart
} from 'recharts';
import { 
  Calendar, TrendingUp, Package, Users, Clock, CheckCircle, 
  AlertTriangle, Download, Filter, RefreshCw
} from 'lucide-react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

interface AnalyticsData {
  overview: {
    total_bookings: number;
    booking_growth: number;
    total_weight: number;
    average_weight: number | null;
    completion_rate: number;
    active_practices: number;
    new_users: number;
  };
  bookings: {
    by_status: Record<string, number>;
    daily_trend: Record<string, number>;
    average_processing_time: number;
    peak_booking_hours: Record<string, number>;
  };
  waste: {
    by_type: Array<{ waste_type: string; count: number; total_weight: number }>;
    monthly_volume: Record<string, number>;
    total_weight_processed: number;
    average_container_quantity: number;
  };
  performance: {
    completion_rate: number;
    cancellation_rate: number;
    on_time_collection_rate: number;
    customer_satisfaction: number;
  };
}

interface Props {
  analytics: AnalyticsData;
  period: string;
  periodOptions: Record<string, string>;
}

interface BreadcrumbItem {
  title: string;
  href: string;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const AnalyticsDashboard: React.FC<Props> = ({ analytics, period, periodOptions }) => {
  const [selectedPeriod, setSelectedPeriod] = useState(period);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin' },
    { title: 'Analytics', href: '/admin/analytics' }
  ];

  const handlePeriodChange = (newPeriod: string) => {
    setSelectedPeriod(newPeriod);
    router.get('/admin/analytics', { period: newPeriod }, { preserveState: true });
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    router.reload({
      onFinish: () => setIsRefreshing(false),
    });
  };

  const handleExport = (type: string) => {
    setIsRefreshing(true);
    window.open(`/admin/analytics/export?type=${type}&format=csv&start_date=${new Date().toISOString().split('T')[0]}&end_date=${new Date().toISOString().split('T')[0]}`);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  // Transform data for charts
  const statusData = Array.isArray(Object.entries(analytics.bookings.by_status))
    ? Object.entries(analytics.bookings.by_status).map(([status, count]) => ({
        name: status.charAt(0).toUpperCase() + status.slice(1),
        value: count,
      }))
    : [];

  const dailyTrendData = Array.isArray(Object.entries(analytics.bookings.daily_trend))
    ? Object.entries(analytics.bookings.daily_trend).map(([date, count]) => ({
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        bookings: count,
      }))
    : [];

  const wasteTypeData = Array.isArray(analytics.waste.by_type)
    ? analytics.waste.by_type.map(item => ({
        name: item.waste_type || 'Unknown',
        weight: item.total_weight,
        count: item.count,
      }))
    : [];

  const peakHoursData = Array.isArray(Object.entries(analytics.bookings.peak_booking_hours))
    ? Object.entries(analytics.bookings.peak_booking_hours).map(([hour, count]) => ({
        hour: `${hour}:00`,
        bookings: count,
      }))
    : [];

  const StatCard = ({ title, value, change, icon: Icon, color = 'blue' }: {
    title: string;
    value: string | number;
    change?: number;
    icon: React.ElementType;
    color?: string;
  }) => (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change !== undefined && (
            <p className={`text-sm flex items-center mt-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              <TrendingUp className="h-4 w-4 mr-1" />
              {change >= 0 ? '+' : ''}{change}%
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full bg-${color}-100`}>
          <Icon className={`h-6 w-6 text-${color}-600`} />
        </div>
      </div>
    </div>
  );

  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="Analytics Dashboard" />
      
      <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-gray-600">Monitor your waste management operations</p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Period Selector */}
            <select
              value={selectedPeriod}
              onChange={(e) => handlePeriodChange(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {Object.entries(periodOptions).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>

            {/* Export Button */}
            <button
              onClick={() => handleExport('overview')}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
            >
              <Download className="h-4 w-4" />
              Export
            </button>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              className={`flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm ${isRefreshing ? 'animate-pulse' : ''}`}
              disabled={isRefreshing}
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Bookings"
            value={analytics.overview.total_bookings.toLocaleString()}
            change={analytics.overview.booking_growth}
            icon={Package}
            color="blue"
          />
          <StatCard
            title="Total Weight (kg)"
            value={analytics.overview.total_weight.toLocaleString()}
            icon={Package}
            color="green"
          />
          <StatCard
            title="Completion Rate"
            value={`${analytics.overview.completion_rate}%`}
            icon={CheckCircle}
            color="emerald"
          />
          <StatCard
            title="Active Practices"
            value={analytics.overview.active_practices}
            icon={Users}
            color="purple"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Bookings Trend */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Bookings Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={dailyTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="bookings" stroke="#3B82F6" fill="#93C5FD" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Booking Status Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Status Distribution</h3>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-gray-600">No booking status data available</p>
            )}
          </div>

          {/* Waste by Type */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Waste Volume by Type</h3>
            {wasteTypeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={wasteTypeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="weight" fill="#10B981" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-gray-600">No waste type data available</p>
            )}
          </div>

          {/* Peak Booking Hours */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Peak Booking Hours</h3>
            {peakHoursData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={peakHoursData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="bookings" stroke="#F59E0B" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-gray-600">No peak hours data available</p>
            )}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {analytics.performance.completion_rate}%
              </div>
              <div className="text-sm text-gray-600">Completion Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">
                {analytics.performance.cancellation_rate}%
              </div>
              <div className="text-sm text-gray-600">Cancellation Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {analytics.performance.on_time_collection_rate}%
              </div>
              <div className="text-sm text-gray-600">On-Time Collection</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {analytics.performance.customer_satisfaction}/5
              </div>
              <div className="text-sm text-gray-600">Customer Satisfaction</div>
            </div>
          </div>
        </div>

        {/* Key Insights */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
              <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900">Booking Growth</p>
                <p className="text-sm text-blue-700">
                  Bookings increased by {analytics.overview.booking_growth}% compared to the previous period.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-green-900">High Completion Rate</p>
                <p className="text-sm text-green-700">
                  {analytics.performance.completion_rate}% of bookings are being completed successfully.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg">
              <Clock className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-900">Processing Time</p>
                <p className="text-sm text-amber-700">
                  Average processing time is {analytics.bookings.average_processing_time} hours.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppSidebarLayout>
  );
};

export default AnalyticsDashboard;