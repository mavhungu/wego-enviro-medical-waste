import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
  ArrowLeft, Calendar, Clock, Building, Package, Weight,
  FileText, CheckCircle, XCircle, Edit, Trash2, UserPlus2, Phone, Mail
} from 'lucide-react';
import { BreadcrumbItem, Practice, User } from '@/types';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Booking {
  booking_reference: string;
  notes: string;
  user: User;
  confirmed_at: string;
  collected_at: string;
  id: number;
  practice: Practice;
  pickup_date: string;
  pickup_time: string;
  waste_type: string;
  estimated_weight: number;
  status: string;
  special_instructions?: string;
  created_at: string;
  updated_at: string;
}

interface PageProps {
  booking: Booking;
}

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Bookings Details',
    href: '/admin/bookings',
  },
  {
    title: 'Booking Details',
    href: '#',
  },
];

export default function Show({ booking }: PageProps) {
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'pending':
        return 'secondary';
      case 'confirmed':
        return 'default';
      case 'in_progress':
        return 'outline';
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const quickAction = (action: 'confirm' | 'collected' | 'cancel') => {
    const routes = {
      confirm: route('admin.bookings.confirm', booking.id),
      collected: route('admin.bookings.mark-collected', booking.id),
      cancel: route('admin.bookings.cancel', booking.id)
    };
    router.post(routes[action]);
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this booking?')) {
      router.delete(route('admin.bookings.destroy', booking.id));
    }
  };

  const formatDateTime = (value: string) =>
    new Date(value).toLocaleString('en-ZA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title={`Booking #${booking.id}`} />
      
      <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href={route('admin.bookings.index')}>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Booking #{booking.booking_reference}
              </h1>
              <p className="text-sm text-muted-foreground">
                View and manage booking details
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {booking.status === 'pending' && (
              <Button onClick={() => quickAction('confirm')} size="sm" className="gap-2">
                <CheckCircle className="h-4 w-4" />
                Confirm
              </Button>
            )}
            {booking.status === 'confirmed' && (
              <Button onClick={() => quickAction('collected')} size="sm" className="gap-2" variant="secondary">
                <CheckCircle className="h-4 w-4" />
                Mark Collected
              </Button>
            )}
            {['pending', 'confirmed'].includes(booking.status) && (
              <Button onClick={() => quickAction('cancel')} size="sm" variant="destructive" className="gap-2">
                <XCircle className="h-4 w-4" />
                Cancel
              </Button>
            )}
            <Link href={route('admin.bookings.edit', booking.id)}>
              <Button size="sm" variant="outline" className="gap-2">
                <Edit className="h-4 w-4" />
                Edit
              </Button>
            </Link>
            <Button onClick={handleDelete} size="sm" variant="outline" className="gap-2 text-destructive hover:text-destructive">
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Booking Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Booking Reference</label>
                    <p className="text-sm font-mono bg-muted rounded p-2">{booking.booking_reference}</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Status</label>
                    <div>
                      <Badge variant={getStatusVariant(booking.status)} className="text-xs">
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Pickup Date
                    </label>
                    <p className="text-sm">{booking.pickup_date}</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      Pickup Time
                    </label>
                    <p className="text-sm">{booking.pickup_time}</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                      <Package className="h-4 w-4" />
                      Waste Type
                    </label>
                    <p className="text-sm">{booking.waste_type}</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                      <Weight className="h-4 w-4" />
                      Estimated Weight
                    </label>
                    <p className="text-sm">{booking.estimated_weight} kg</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {booking.special_instructions && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Special Instructions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Alert>
                    <AlertDescription className="whitespace-pre-wrap">
                      {booking.special_instructions}
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            )}

            {booking.notes && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Admin Notes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Alert>
                    <AlertDescription className="whitespace-pre-wrap">
                      {booking.notes}
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus2 className="h-5 w-5" />
                  Customer
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Name</label>
                  <p className="text-sm">{booking.user.name}</p>
                </div>
                <Separator />
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Email</label>
                  <a 
                    href={`mailto:${booking.user.email}`} 
                    className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    <Mail className="h-3 w-3" />
                    {booking.user.email}
                  </a>
                </div>
                {booking.user.phone && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Phone</label>
                      <a 
                        href={`tel:${booking.user.phone}`} 
                        className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <Phone className="h-3 w-3" />
                        {booking.user.phone}
                      </a>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Practice
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Practice Name</label>
                  <p className="text-sm font-medium">{booking.practice.name}</p>
                </div>
                {booking.practice.address && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Address</label>
                      <p className="text-sm">{booking.practice.address}</p>
                    </div>
                  </>
                )}
                {booking.practice.phone && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Phone</label>
                      <a 
                        href={`tel:${booking.practice.phone}`} 
                        className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <Phone className="h-3 w-3" />
                        {booking.practice.phone}
                      </a>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Created</label>
                  <p className="text-sm">{formatDateTime(booking.created_at)}</p>
                </div>
                {booking.confirmed_at && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Confirmed</label>
                      <p className="text-sm">{formatDateTime(booking.confirmed_at)}</p>
                    </div>
                  </>
                )}
                {booking.collected_at && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Collected</label>
                      <p className="text-sm">{formatDateTime(booking.collected_at)}</p>
                    </div>
                  </>
                )}
                <Separator />
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Last Updated</label>
                  <p className="text-sm">{formatDateTime(booking.updated_at)}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppSidebarLayout>
  );
}