import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Booking, BreadcrumbItem, Practice } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Building, Calendar, CheckCircle, Clock, Download, Edit, Eye, Filter, Plus, Search, User, XCircle } from 'lucide-react';
import { useState } from 'react';

interface BookingProps {
  bookings: {
    data: Booking;
    links: any[];
    meta: any;
  };
  stats: {
    total: number;
    pending: number;
    confirmed: number;
    collected: number;
    completed: number;
    cancelled: number;
  };
  practices: Practice;
  wasteTypes: string[];
  statuses: string[];
  filters: {
    search?: string;
    status?: string;
    waste_type?: string;
    pickup_date_from?: string;
    pickup_date_to?: string;
    practice_id?: string;
  };
  sorting: {
    sort_by?: string;
    sort_direction?: string;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Bookings',
    href: '/admin/bookings',
  },
];
export default function Index({ bookings, practices, statuses, wasteTypes, filters }: BookingProps) {
  const [selectedBookings, setSelectedBookings] = useState([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [showFilters, setShowFilters] = useState(false);


const handleSearch = (searchTerm: string) => {
  const currentFilters = {
    status: filters.status || '',
    waste_type: filters.waste_type || '',
    pickup_date_from: filters.pickup_date_from || '',
    pickup_date_to: filters.pickup_date_to || '',
    practice_id: filters.practice_id || '',
    date_from: filters.date_from || ''
  };

  const cleanFilters = Object.fromEntries(
    Object.entries(currentFilters).filter(([key, value]) => value !== '')
  );

  router.get(
    route('admin.bookings.index'),
    { 
      search: searchTerm || '',
      ...cleanFilters
    },
    {
      preserveState: true,
      preserveScroll: true,
    },
  );
};

  const handleFilter = (filterData) => {
    router.get(route('admin.bookings.index'), filterData, {
      preserveState: true,
      preserveScroll: true,
    });
  };

  const handleBulkUpdate = () => {
    if (selectedBookings.length === 0 || !bulkStatus) return;

    router.post(
      route('admin.bookings.bulk-update'),
      {
        booking_ids: selectedBookings,
        status: bulkStatus,
      },
      {
        onSuccess: () => {
          setSelectedBookings([]);
          setBulkStatus('');
        },
      },
    );
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedBookings(bookings.data.map((booking) => booking.id));
    } else {
      setSelectedBookings([]);
    }
  };

  const handleSelectBooking = (bookingId) => {
    setSelectedBookings((prev) => (prev.includes(bookingId) ? prev.filter((id) => id !== bookingId) : [...prev, bookingId]));
  };

  const getStatusColor = (status: string | number) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'pending':
        return 'secondary';
      case 'confirmed':
        return 'default';
      case 'in_progress':
        return 'outline';
      case 'completed':
        return 'default';
      case 'cancelled':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const quickAction = (booking, action) => {
    const routes = {
      confirm: route('admin.bookings.confirm', booking.id),
      collected: route('admin.bookings.mark-collected', booking.id),
      cancel: route('admin.bookings.cancel', booking.id),
    };

    router.post(routes[action]);
  };

  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="Admin Booking Management" />
      <div className="flex h-full flex-1 flex-col gap-4 p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">Booking Management</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">Manage all bookings in your system</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-0 sm:space-x-2">
            <Button asChild className="w-full sm:w-auto">
              <Link className={buttonVariants({ variant: 'bookingGradient' })} href={''}>
                <Download className="mr-2 h-4 w-4" />
                Export
              </Link>
            </Button>
            <Button asChild className="w-full sm:w-auto">
              <Link className={buttonVariants({ variant: 'userGradient' })} href={route('bookings.create')}>
                <Plus className="mr-2 h-4 w-4" />
                Create Collection
              </Link>
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 rounded-lg border border-gray-200 shadow-sm">
          <div className="p-6">
            <div className="mb-4 flex flex-col gap-4 sm:flex-row">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute top-3 left-3 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    name="search"
                    placeholder="Search by booking reference, tracking number, customer name, email, or practice..."
                    defaultValue={filters.search}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleSearch(e.target.value);
                      }
                    }}
                    className="w-full pl-10"
                  />
                </div>
              </div>
              <Button onClick={() => setShowFilters(!showFilters)} variant="outline" className="inline-flex items-center">
                <Filter className="mr-2 h-4 w-4" />
                Filters
              </Button>
            </div>

            {showFilters && (
              <div className="grid grid-cols-1 gap-4 border-t border-gray-200 pt-4 md:grid-cols-4">
                <Select onValueChange={(value) => handleFilter({ status: value === 'all' ? '' : value })} defaultValue={filters.status || 'all'}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    {statuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  onValueChange={(value) => handleFilter({ waste_type: value === 'all' ? '' : value })}
                  defaultValue={filters.waste_type || 'all'}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Waste Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Waste Types</SelectItem>
                    {wasteTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  onValueChange={(value) => handleFilter({ practice_id: value === 'all' ? '' : value })}
                  defaultValue={filters.practice_id || 'all'}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Practices" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Practices</SelectItem>
                    {practices.map((practice) => (
                      <SelectItem key={practice.id} value={practice.id}>
                        {practice.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Input type="date" onChange={(e) => handleFilter({ date_from: e.target.value })} defaultValue={filters.date_from} />
              </div>
            )}
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedBookings.length > 0 && (
          <div className="mb-6 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-blue-700">{selectedBookings.length} booking(s) selected</p>
              <div className="flex items-center space-x-2">
                <Select value={bulkStatus} onValueChange={(value) => setBulkStatus(value)}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Select Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                <Button className="custom-user-button-gradient hover:cursor-pointer" onClick={handleBulkUpdate} disabled={!bulkStatus} size="sm">
                  Update Status
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Bookings Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox 
                        checked={selectedBookings.length === bookings.data.length && bookings.data.length > 0} 
                        onCheckedChange={handleSelectAll} 
                      />
                    </TableHead>
                    <TableHead>Booking</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Practice</TableHead>
                    <TableHead>Pickup Details</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.data.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <div className="text-muted-foreground">No bookings found</div>
                          <Button asChild variant="outline" size="sm">
                            <Link href={route('bookings.create')}>
                              <Plus className="mr-2 h-4 w-4" />
                              Create First Booking
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    bookings.data.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell>
                          <Checkbox 
                            checked={selectedBookings.includes(booking.id)} 
                            onCheckedChange={() => handleSelectBooking(booking.id)} 
                          />
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-medium">{booking.booking_reference}</div>
                            <div className="text-sm text-muted-foreground">
                              {booking.waste_type} • {booking.estimated_weight}kg
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <div className="space-y-1">
                              <div className="font-medium">{booking.user.name}</div>
                              <div className="text-sm text-muted-foreground">{booking.user.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Building className="h-4 w-4 text-muted-foreground" />
                            <div className="space-y-1">
                              <div className="font-medium">{booking.practice.name}</div>
                              <div className="text-sm text-muted-foreground">{booking.practice.address}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-muted-foreground" />
                              <span className="text-sm">{booking.pickup_date}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              <span className="text-sm">{booking.pickup_time}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusVariant(booking.status)}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={route('admin.bookings.show', booking.id)}>
                                <Eye className="h-4 w-4" />
                              </Link>
                            </Button>
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={route('admin.bookings.edit', booking.id)}>
                                <Edit className="h-4 w-4" />
                              </Link>
                            </Button>
                            {booking.status === 'pending' && (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => quickAction(booking, 'confirm')} 
                                title="Confirm"
                              >
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              </Button>
                            )}
                            {booking.status === 'confirmed' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => quickAction(booking, 'collected')}
                                title="Mark as Collected"
                              >
                                <CheckCircle className="h-4 w-4 text-purple-600" />
                              </Button>
                            )}
                            {['pending', 'confirmed'].includes(booking.status) && (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => quickAction(booking, 'cancel')} 
                                title="Cancel"
                              >
                                <XCircle className="h-4 w-4 text-red-600" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {bookings.links && bookings.data.length > 0 && (
              <div className="flex items-center justify-between px-6 py-4 border-t">
                <div className="text-sm text-muted-foreground">
                  Showing {bookings.from} to {bookings.to} of {bookings.total} results
                </div>
                <div className="flex items-center gap-2">
                  {bookings.links.map((link, index) => (
                    <Button
                      key={index}
                      onClick={() => link.url && router.get(link.url)}
                      disabled={!link.url}
                      variant={link.active ? 'default' : 'outline'}
                      size="sm"
                      className={!link.url ? 'cursor-not-allowed opacity-50' : ''}
                      dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppSidebarLayout>
  );
}
