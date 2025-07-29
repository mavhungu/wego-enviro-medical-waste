import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  ResponsiveContainer 
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Loader2, Download, TrendingUp, TrendingDown } from 'lucide-react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { BreadcrumbItem } from '@/types';

interface AnalyticsData {
  overview: {
    total_bookings: number;
    booking_growth: number;
    total_weight: number;
    average_weight: number;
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
  practices: {
    top_practices: Array<{ id: number; name: string; bookings_count: number }>;
    by_type: Record<string, number>;
    average_bookings_per_practice: number;
  };
  trends: {
    weekly_bookings: Array<{ week: number; year: number; count: number }>;
    seasonal_patterns: Record<string, number>;
    day_of_week_distribution: Record<string, number>;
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

const breadcrumbs: BreadcrumbItem[] = [
  { title: "Admin", href: "/admin" },
  { title: "Analytics", href: "/admin/analytics" },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658'];

const AnalyticsDashboard: React.FC<Props> = ({ analytics, period, periodOptions }) => {
  const [selectedPeriod, setSelectedPeriod] = useState(period);
  const [isLoading, setIsLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState<string | null>(null);

  const handlePeriodChange = async (value: string) => {
    if (value === selectedPeriod) return;
    
    setIsLoading(true);
    setSelectedPeriod(value);
    
    router.get('/admin/analytics', { period: value }, {
      preserveState: true,
      onFinish: () => setIsLoading(false),
      onError: () => setIsLoading(false)
    });
  };

  const handleExport = async (type: string) => {
    setExportLoading(type);
    
    try {
      const params = new URLSearchParams({
        type,
        format: 'csv',
        start_date: new Date(Date.now() - (parseInt(period) * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        end_date: new Date().toISOString().split('T')[0]
      });

      const response = await fetch(`/admin/analytics/export?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Export failed');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}_analytics_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setExportLoading(null);
    }
  };

  // Prepare chart data with error handling
  const dailyTrendData = React.useMemo(() => {
    if (!analytics.bookings?.daily_trend) return [];
    return Object.entries(analytics.bookings.daily_trend)
      .map(([date, count]) => ({
        date: new Date(date).toLocaleDateString(),
        count: Number(count) || 0,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [analytics.bookings?.daily_trend]);

  const wasteTypeData = React.useMemo(() => {
    if (!analytics.waste?.by_type) return [];
    return analytics.waste.by_type.map((item, index) => ({
      name: item.waste_type,
      value: item.count,
      weight: item.total_weight,
      color: COLORS[index % COLORS.length]
    }));
  }, [analytics.waste?.by_type]);

  const bookingStatusData = React.useMemo(() => {
    if (!analytics.bookings?.by_status) return [];
    return Object.entries(analytics.bookings.by_status).map(([status, count]) => ({
      status: status.charAt(0).toUpperCase() + status.slice(1),
      count: Number(count) || 0
    }));
  }, [analytics.bookings?.by_status]);

  const peakHoursData = React.useMemo(() => {
    if (!analytics.bookings?.peak_booking_hours) return [];
    return Object.entries(analytics.bookings.peak_booking_hours)
      .map(([hour, count]) => ({
        hour: `${hour}:00`,
        bookings: Number(count) || 0
      }))
      .sort((a, b) => parseInt(a.hour) - parseInt(b.hour));
  }, [analytics.bookings?.peak_booking_hours]);

  const weeklyTrendData = React.useMemo(() => {
    if (!analytics.trends?.weekly_bookings) return [];
    return analytics.trends.weekly_bookings.map(item => ({
      week: `W${item.week}`,
      year: item.year,
      count: item.count,
      label: `Week ${item.week}, ${item.year}`
    }));
  }, [analytics.trends?.weekly_bookings]);

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num);
  };

  const formatWeight = (weight: number) => {
    return `${weight.toFixed(1)} kg`;
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="Analytics Dashboard" />
      <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
            <p className="text-muted-foreground">
              Comprehensive insights into waste collection performance
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Select value={selectedPeriod} onValueChange={handlePeriodChange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(periodOptions).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button 
              variant="outline" 
              onClick={() => handleExport('all')}
              disabled={exportLoading === 'all'}
            >
              {exportLoading === 'all' ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              Export Data
            </Button>
          </div>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading analytics...</span>
          </div>
        )}

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              {analytics.overview?.booking_growth >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatNumber(analytics.overview?.total_bookings || 0)}
              </div>
              <p className={`text-xs ${
                (analytics.overview?.booking_growth || 0) >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {analytics.overview?.booking_growth >= 0 ? '+' : ''}
                {formatPercentage(analytics.overview?.booking_growth || 0)} from last period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Weight</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatWeight(analytics.overview?.total_weight || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Avg: {formatWeight(analytics.overview?.average_weight || 0)} per booking
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatPercentage(analytics.overview?.completion_rate || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatNumber(analytics.overview?.active_practices || 0)} active practices
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">New Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatNumber(analytics.overview?.new_users || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                This period
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Bookings Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Bookings Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Booking Status Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Booking Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={bookingStatusData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Waste Type Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Waste Type Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={wasteTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {wasteTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Peak Booking Hours */}
          <Card>
            <CardHeader>
              <CardTitle>Peak Booking Hours</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={peakHoursData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="bookings" fill="#00C49F" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatPercentage(analytics.performance?.completion_rate || 0)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Cancellation Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatPercentage(analytics.performance?.cancellation_rate || 0)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">On-time Collection</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatPercentage(analytics.performance?.on_time_collection_rate || 0)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Customer Satisfaction</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatPercentage(analytics.performance?.customer_satisfaction || 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Weekly Trend */}
        {weeklyTrendData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Weekly Booking Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={weeklyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(label, payload) => {
                      const item = payload?.[0]?.payload;
                      return item ? item.label : label;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#FF8042" 
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
        </div>
      </div>
    </AppSidebarLayout>
  );
};

export default AnalyticsDashboard;