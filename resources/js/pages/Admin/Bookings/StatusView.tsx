import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
  ArrowLeft, Calendar, Clock, Building, Package, Weight,
  FileText, CheckCircle, XCircle, Edit, Trash2, UserPlus2, Phone, Mail,
  Search, Filter, Download, MoreHorizontal, Eye, AlertCircle,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight
} from 'lucide-react';
import { BreadcrumbItem, Practice, User } from '@/types';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';

interface Booking {
  id: number;
  booking_reference: string;
  tracking_number: string;
  pickup_date: string;
  pickup_time: string;
  waste_type: string;
  estimated_weight: number;
  container_quantity: number;
  status: string;
  special_instructions?: string;
  notes?: string;
  confirmed_at?: string;
  collected_at?: string;
  created_at: string;
  updated_at: string;
  user: User;
  practice: Practice;
}

interface StatusInfo {
  title: string;
  description: string;
  color: string;
  icon: string;
  actions: string[];
}

interface Stats {
  total: number;
  today?: number;
  this_week?: number;
  this_month?: number;
  overdue?: number;
  upcoming?: number;
  today_pickups?: number;
  upcoming_pickups?: number;
  cancelled_today?: number;
  cancelled_this_week?: number;
  collected_today?: number;
  completed_today?: number;
  total_weight?: number;
}

interface PaginationData {
  data: Booking[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

interface PageProps {
  bookings: PaginationData;
  status: string;
  statusInfo: StatusInfo;
  stats: Stats;
  practices: Practice[];
  wasteTypes: string[];
  filters: {
    search?: string;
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

const StatusView: React.FC<PageProps> = ({
  bookings,
  status,
  statusInfo,
  stats,
  practices,
  wasteTypes,
  filters,
  sorting
}) => {
  const [selectedBookings, setSelectedBookings] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: 'Bookings',
      href: '/admin/bookings',
    },
    {
      title: statusInfo.title,
      href: '#',
    },
  ];

  const getStatusVariant = (bookingStatus: string) => {
    switch (bookingStatus) {
      case 'pending':
        return 'secondary';
      case 'confirmed':
        return 'default';
      case 'collected':
        return 'outline';
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getStatusColor = (color: string) => {
    switch (color) {
      case 'yellow':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'blue':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'green':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'red':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const quickAction = (action: 'confirm' | 'collected' | 'cancel', bookingId: number) => {
    const routes = {
      confirm: route('admin.bookings.confirm', bookingId),
      collected: route('admin.bookings.mark-collected', bookingId),
      cancel: route('admin.bookings.cancel', bookingId)
    };
    router.post(routes[action]);
  };

  const handleDelete = (bookingId: number) => {
    if (confirm('Are you sure you want to delete this booking?')) {
      router.delete(route('admin.bookings.destroy', bookingId));
    }
  };

  const handleBulkAction = (action: string) => {
    if (selectedBookings.length === 0) {
      alert('Please select bookings first');
      return;
    }

    if (action === 'delete') {
      if (confirm(`Are you sure you want to delete ${selectedBookings.length} bookings?`)) {
        router.post(route('admin.bookings.bulk-delete'), {
          booking_ids: selectedBookings
        });
      }
    } else {
      router.post(route('admin.bookings.bulk-update'), {
        booking_ids: selectedBookings,
        status: action
      });
    }
    setSelectedBookings([]);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedBookings(bookings.data.map(booking => booking.id));
    } else {
      setSelectedBookings([]);
    }
  };

  const handleSelectBooking = (bookingId: number, checked: boolean) => {
    if (checked) {
      setSelectedBookings([...selectedBookings, bookingId]);
    } else {
      setSelectedBookings(selectedBookings.filter(id => id !== bookingId));
    }
  };

  const handleFilter = (key: string, value: string) => {
    router.get(route('admin.bookings.status', status), {
      ...filters,
      [key]: value || undefined
    }, { preserveState: true });
  };

  const handleSort = (column: string) => {
    const direction = sorting.sort_by === column && sorting.sort_direction === 'asc' ? 'desc' : 'asc';
    router.get(route('admin.bookings.status', status), {
      ...filters,
      sort_by: column,
      sort_direction: direction
    }, { preserveState: true });
  };

  const formatDateTime = (value: string) =>
    new Date(value).toLocaleString('en-ZA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

  const renderActionButtons = (booking: Booking) => {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={route('admin.bookings.show', booking.id)} className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              View Details
            </Link>
          </DropdownMenuItem>
          
          {statusInfo.actions.includes('confirm') && booking.status === 'pending' && (
            <DropdownMenuItem onClick={() => quickAction('confirm', booking.id)} className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Confirm
            </DropdownMenuItem>
          )}
          
          {statusInfo.actions.includes('mark_collected') && booking.status === 'confirmed' && (
            <DropdownMenuItem onClick={() => quickAction('collected', booking.id)} className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Mark Collected
            </DropdownMenuItem>
          )}
          
          {statusInfo.actions.includes('edit') && (
            <DropdownMenuItem asChild>
              <Link href={route('admin.bookings.edit', booking.id)} className="flex items-center gap-2">
                <Edit className="h-4 w-4" />
                Edit
              </Link>
            </DropdownMenuItem>
          )}
          
          {statusInfo.actions.includes('cancel') && ['pending', 'confirmed'].includes(booking.status) && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => quickAction('cancel', booking.id)}
                className="flex items-center gap-2 text-orange-600"
              >
                <XCircle className="h-4 w-4" />
                Cancel
              </DropdownMenuItem>
            </>
          )}
          
          {statusInfo.actions.includes('delete') && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => handleDelete(booking.id)}
                className="flex items-center gap-2 text-red-600"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const renderStatsCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total {statusInfo.title}</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
            <div className={`p-2 rounded-lg ${getStatusColor(statusInfo.color)}`}>
              <Package className="h-4 w-4" />
            </div>
          </div>
        </CardContent>
      </Card>

      {status === 'pending' && (
        <>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Overdue</p>
                  <p className="text-2xl font-bold text-red-600">{stats.overdue || 0}</p>
                </div>
                <div className="p-2 rounded-lg bg-red-50 text-red-600">
                  <AlertCircle className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Upcoming (7 days)</p>
                  <p className="text-2xl font-bold">{stats.upcoming || 0}</p>
                </div>
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                  <Calendar className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {status === 'confirmed' && (
        <>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Today's Pickups</p>
                  <p className="text-2xl font-bold">{stats.today_pickups || 0}</p>
                </div>
                <div className="p-2 rounded-lg bg-green-50 text-green-600">
                  <Clock className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Upcoming Pickups</p>
                  <p className="text-2xl font-bold">{stats.upcoming_pickups || 0}</p>
                </div>
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                  <Calendar className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {(status === 'collected' || status === 'completed') && stats.total_weight && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Weight</p>
                <p className="text-2xl font-bold">{stats.total_weight} kg</p>
              </div>
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <Weight className="h-4 w-4" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">This Month</p>
              <p className="text-2xl font-bold">{stats.this_month || 0}</p>
            </div>
            <div className="p-2 rounded-lg bg-gray-50 text-gray-600">
              <Calendar className="h-4 w-4" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderFilters = () => (
    showFilters && (
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="waste_type">Waste Type</Label>
              <Select 
                value={filters.waste_type || ''} 
                onValueChange={(value) => handleFilter('waste_type', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All types</SelectItem>
                  {wasteTypes.map(type => (
                    <SelectItem key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="practice_id">Practice</Label>
              <Select 
                value={filters.practice_id || ''} 
                onValueChange={(value) => handleFilter('practice_id', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All practices" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All practices</SelectItem>
                  {practices.map(practice => (
                    <SelectItem key={practice.id} value={practice.id.toString()}>
                      {practice.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date_from">Date From</Label>
              <Input
                id="date_from"
                type="date"
                value={filters.pickup_date_from || ''}
                onChange={(e) => handleFilter('pickup_date_from', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="date_to">Date To</Label>
              <Input
                id="date_to"
                type="date"
                value={filters.pickup_date_to || ''}
                onChange={(e) => handleFilter('pickup_date_to', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    )
  );

  const renderPagination = () => (
    <div className="flex items-center justify-between px-2 py-4">
      <div className="flex items-center text-sm text-muted-foreground">
        Showing {bookings.from} to {bookings.to} of {bookings.total} results
      </div>
      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.get(route('admin.bookings.status', status), { ...filters, page: 1 })}
          disabled={bookings.current_page === 1}
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.get(route('admin.bookings.status', status), { ...filters, page: bookings.current_page - 1 })}
          disabled={bookings.current_page === 1}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm">
          Page {bookings.current_page} of {bookings.last_page}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.get(route('admin.bookings.status', status), { ...filters, page: bookings.current_page + 1 })}
          disabled={bookings.current_page === bookings.last_page}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.get(route('admin.bookings.status', status), { ...filters, page: bookings.last_page })}
          disabled={bookings.current_page === bookings.last_page}
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title={statusInfo.title} />
      
      <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href={route('admin.bookings.index')}>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                {statusInfo.title}
              </h1>
              <p className="text-sm text-muted-foreground">
                {statusInfo.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/*<div className="flex items-center space-x-2">
              <Input
                placeholder="Search bookings..."
                value={filters.search || ''}
                onChange={(e) => handleFilter('search', e.target.value)}
                className="w-64"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="gap-2"
              >
                <Filter className="h-4 w-4" />
                Filters
              </Button>
            </div>*/}

            {selectedBookings.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    Bulk Actions ({selectedBookings.length})
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {statusInfo.actions.includes('confirm') && (
                    <DropdownMenuItem onClick={() => handleBulkAction('confirmed')}>
                      Confirm Selected
                    </DropdownMenuItem>
                  )}
                  {statusInfo.actions.includes('cancel') && (
                    <DropdownMenuItem onClick={() => handleBulkAction('cancelled')}>
                      Cancel Selected
                    </DropdownMenuItem>
                  )}
                  {statusInfo.actions.includes('delete') && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => handleBulkAction('delete')}
                        className="text-red-600"
                      >
                        Delete Selected
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/*<Button
              variant="outline"
              size="sm"
              onClick={() => window.open(route('admin.bookings.export', filters))}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Export
            </Button>*/}
          </div>
        </div>

        {/* Stats */}
        {renderStatsCards()}

        {/* Filters */}
        {renderFilters()}

        {/* Bookings Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedBookings.length === bookings.data.length && bookings.data.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort('booking_reference')}>
                    Reference
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort('pickup_date')}>
                    Pickup Date
                  </TableHead>
                  <TableHead>Practice</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Waste Type</TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort('estimated_weight')}>
                    Weight
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort('status')}>
                    Status
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort('created_at')}>
                    Created
                  </TableHead>
                  <TableHead className="w-12">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.data.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedBookings.includes(booking.id)}
                        onCheckedChange={(checked) => handleSelectBooking(booking.id, checked)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{booking.booking_reference}</div>
                        {booking.tracking_number && (
                          <div className="text-xs text-muted-foreground">
                            Track: {booking.tracking_number}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span className="text-sm">
                            {new Date(booking.pickup_date).toLocaleDateString('en-ZA')}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span className="text-xs">{booking.pickup_time}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1">
                          <Building className="h-3 w-3" />
                          <span className="text-sm font-medium">{booking.practice.name}</span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {booking.practice.address}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1">
                          <UserPlus2 className="h-3 w-3" />
                          <span className="text-sm">{booking.user.name}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          <span>{booking.user.email}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {booking.waste_type.charAt(0).toUpperCase() + booking.waste_type.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>{booking.estimated_weight} kg</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(booking.status)}>
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <time className="text-sm text-muted-foreground">
                        {formatDateTime(booking.created_at)}
                      </time>
                    </TableCell>
                    <TableCell>
                      {renderActionButtons(booking)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {bookings.data.length === 0 && (
              <div className="text-center py-8">
                <Package className="mx-auto h-12 w-12 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  No {status} bookings found
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pagination */}
        {renderPagination()}
      </div>
    </AppSidebarLayout>
  );
};

export default StatusView;