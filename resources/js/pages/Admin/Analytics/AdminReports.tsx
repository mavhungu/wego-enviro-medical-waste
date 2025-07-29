import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from 'recharts';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
  { title: "Admin", href: "/admin" },
  { title: "Analytics", href: "/admin/reports" },
]

interface ReportData {
  summary?: {
    total_bookings: number;
    completed: number;
    cancelled: number;
    total_weight: number;
    avg_weight: number;
  };
  daily_breakdown?: Array<{ date: string; bookings: number; weight: number }>;
  by_type?: Array<{ waste_type: string; bookings: number; total_weight: number }>;
  environmental_impact?: {
    waste_diverted: number;
    co2_saved: number;
    landfill_avoided: number;
  };
  top_generators?: Array<{ id: number; name: string; bookings_count: number; bookings: Array<{ total_weight: number }> }>;
  revenue_summary?: {
    total_revenue: number;
    avg_booking_value: number;
    monthly_recurring: number;
  };
}

interface Props {
  reports: ReportData;
  reportType: string;
  reportTypes: Record<string, string>;
  startDate: string;
  endDate: string;
}

const Reports: React.FC<Props> = ({ reports, reportType, reportTypes, startDate, endDate, }) => {
  const [selectedReportType, setSelectedReportType] = useState(reportType);
  const [selectedStartDate, setSelectedStartDate] = useState(startDate);
  const [selectedEndDate, setSelectedEndDate] = useState(endDate);
  const [isLoading, setIsLoading] = useState(false);

  const handleReportTypeChange = (value: string) => {
    setSelectedReportType(value);
    window.location.href = `/admin/analytics/reports?type=${value}&start_date=${selectedStartDate}&end_date=${selectedEndDate}`;
  };

  const handleDateChange = () => {
    window.location.href = `/admin/analytics/reports?type=${selectedReportType}&start_date=${selectedStartDate}&end_date=${selectedEndDate}`;
  };

  const handleExport = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/admin/analytics/export?type=${selectedReportType}&format=csv&start_date=${selectedStartDate}&end_date=${selectedEndDate}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedReportType}_report_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="Reports" />
      <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Reports</h1>
          <div className="flex gap-4">
            <Select value={selectedReportType} onValueChange={handleReportTypeChange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select report type" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(reportTypes).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={selectedStartDate}
              onChange={(e) => setSelectedStartDate(e.target.value)}
              className="w-[180px]"
            />
            <Input
              type="date"
              value={selectedEndDate}
              onChange={(e) => setSelectedEndDate(e.target.value)}
              className="w-[180px]"
            />
            <Button onClick={handleDateChange}>Apply Dates</Button>
            <Button
              onClick={handleExport}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Export Report
            </Button>
          </div>
        </div>

        {selectedReportType === 'bookings' && reports.summary && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Total Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{reports.summary.total_bookings}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Completed</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{reports.summary.completed}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Cancelled</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{reports.summary.cancelled}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Total Weight</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{reports.summary.total_weight} kg</p>
                <p className="text-sm text-muted-foreground">
                  Avg: {reports.summary.avg_weight.toFixed(2)} kg/booking
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {selectedReportType === 'bookings' && reports.daily_breakdown && (
          <Card>
            <CardHeader>
              <CardTitle>Daily Booking Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <LineChart width={600} height={300} data={reports.daily_breakdown}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="bookings" stroke="#0088FE" name="Bookings" />
                <Line type="monotone" dataKey="weight" stroke="#00C49F" name="Weight (kg)" />
              </LineChart>
            </CardContent>
          </Card>
        )}

        {selectedReportType === 'waste' && reports.by_type && (
          <Card>
            <CardHeader>
              <CardTitle>Waste by Type</CardTitle>
            </CardHeader>
            <CardContent>
              <BarChart width={600} height={300} data={reports.by_type}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="waste_type" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="bookings" fill="#0088FE" name="Bookings" />
                <Bar dataKey="total_weight" fill="#00C49F" name="Total Weight (kg)" />
              </BarChart>
            </CardContent>
          </Card>
        )}

        {selectedReportType === 'waste' && reports.environmental_impact && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Waste Diverted</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{reports.environmental_impact.waste_diverted} kg</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>CO2 Saved</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{reports.environmental_impact.co2_saved} kg</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Landfill Avoided</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{reports.environmental_impact.landfill_avoided} kg</p>
              </CardContent>
            </Card>
          </div>
        )}

        {selectedReportType === 'practices' && reports.top_generators && (
          <Card>
            <CardHeader>
              <CardTitle>Top Waste Generators</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase bg-muted">
                    <tr>
                      <th className="px-6 py-3">Practice Name</th>
                      <th className="px-6 py-3">Bookings</th>
                      <th className="px-6 py-3">Total Weight (kg)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.top_generators.map(practice => (
                      <tr key={practice.id} className="border-b">
                        <td className="px-6 py-4">{practice.name}</td>
                        <td className="px-6 py-4">{practice.bookings_count}</td>
                        <td className="px-6 py-4">{practice.bookings[0]?.total_weight ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {selectedReportType === 'financial' && reports.revenue_summary && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Total Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">${reports.revenue_summary.total_revenue}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Average Booking Value</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">${reports.revenue_summary.avg_booking_value}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Monthly Recurring</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">${reports.revenue_summary.monthly_recurring}</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppSidebarLayout>
  );
};

export default Reports;