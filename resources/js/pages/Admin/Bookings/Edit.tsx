import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { BreadcrumbItem, Practice, User } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Calendar, Clock, Save, Trash2, User as UserIcon, Building, Package, Weight } from 'lucide-react';
import { useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface EditBookingProps {
  booking: {
    id: number;
    user_id: number;
    practice_id: number;
    booking_reference: string;
    tracking_number: string;
    pickup_date: string;
    pickup_time: string;
    waste_type: string;
    estimated_weight: number;
    container_quantity: number;
    special_instructions?: string;
    status: string;
    notes?: string;
    created_at: string;
    updated_at: string;
    user: User;
    practice: Practice;
  };
  user: User;
  practice: Practice;
  wasteTypes: string[];
  statuses: string[];
}

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Bookings',
    href: '/admin/bookings',
  },
  {
    title: 'Edit Booking',
    href: '',
  },
];

export default function Edit({ booking, user, practice, wasteTypes, statuses }: EditBookingProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  console.log(booking);

  const { data, setData, put, processing, errors, isDirty } = useForm({
    user_id: booking.user_id,
    practice_id: booking.practice_id,
    pickup_date: booking.pickup_date,
    pickup_time: booking.pickup_time,
    waste_type: booking.waste_type,
    estimated_weight: booking.estimated_weight,
    container_quantity: booking.container_quantity,
    special_instructions: booking.special_instructions || '',
    status: booking.status,
    notes: booking.notes || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    put(route('admin.bookings.update', booking.id), {
      onSuccess: () => {
        setIsSubmitting(false);
      },
      onError: () => {
        setIsSubmitting(false);
      },
    });
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this booking? This action cannot be undone.')) {
      router.delete(route('admin.bookings.destroy', booking.id));
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      collected: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const canDelete = !['confirmed', 'collected'].includes(booking.status);

  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title={`Edit Booking - ${booking.booking_reference}`} />
      
      <div className="flex h-full flex-1 flex-col gap-6 p-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href={route('admin.bookings.index')}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Bookings
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">
                Edit Booking
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Update booking details and status
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href={route('admin.bookings.show', booking.id)}>
                View Details
              </Link>
            </Button>
            {canDelete && (
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            )}
          </div>
        </div>

        {/* Booking Info Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Booking Information</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Reference: {booking.booking_reference} • Tracking: {booking.tracking_number}
                </p>
              </div>
              <Badge className={getStatusColor(booking.status)}>
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </Badge>
            </div>
          </CardHeader>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Customer & Practice Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="h-5 w-5" />
                  Customer & Practice
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="user_id">Customer</Label>
                  <div className="flex items-center gap-3 p-3 border rounded-md bg-gray-50">
                    <UserIcon className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{user.name}</div>
                      <div className="text-sm text-muted-foreground">{user.email}</div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Customer cannot be changed when editing a booking
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="practice_id">Practice</Label>
                  <div className="flex items-center gap-3 p-3 border rounded-md bg-gray-50">
                    <Building className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium">
                        <div>{practice.name}</div>
                        <div className="text-sm text-muted-foreground">{practice.address}</div>
                        </div>
                      {practice.user && (
                        <div className="text-sm text-muted-foreground">
                          Owner: {practice.user.name}
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Practice cannot be changed when editing a booking
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Pickup Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Pickup Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pickup_date">Pickup Date *</Label>
                    <Input
                      id="pickup_date"
                      type="date"
                      value={data.pickup_date}
                      onChange={(e) => setData('pickup_date', e.target.value)}
                      className={errors.pickup_date ? 'border-red-500' : ''}
                    />
                    {errors.pickup_date && (
                      <p className="text-sm text-red-500">{errors.pickup_date}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pickup_time">Pickup Time *</Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="pickup_time"
                        type="time"
                        value={data.pickup_time}
                        onChange={(e) => setData('pickup_time', e.target.value)}
                        className={`pl-10 ${errors.pickup_time ? 'border-red-500' : ''}`}
                      />
                    </div>
                    {errors.pickup_time && (
                      <p className="text-sm text-red-500">{errors.pickup_time}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status *</Label>
                  <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                    <SelectTrigger className={errors.status ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${getStatusColor(status).split(' ')[0]}`} />
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.status && (
                    <p className="text-sm text-red-500">{errors.status}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Waste Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Waste Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="waste_type">Waste Type *</Label>
                  <Select value={data.waste_type} onValueChange={(value) => setData('waste_type', value)}>
                    <SelectTrigger className={errors.waste_type ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select waste type" />
                    </SelectTrigger>
                    <SelectContent>
                      {wasteTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.waste_type && (
                    <p className="text-sm text-red-500">{errors.waste_type}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="estimated_weight">Estimated Weight (kg) *</Label>
                    <div className="relative">
                      <Weight className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="estimated_weight"
                        type="number"
                        step="0.01"
                        min="0.01"
                        max="999999.99"
                        value={data.estimated_weight}
                        onChange={(e) => setData('estimated_weight', parseFloat(e.target.value))}
                        className={`pl-10 ${errors.estimated_weight ? 'border-red-500' : ''}`}
                        placeholder="0.00"
                      />
                    </div>
                    {errors.estimated_weight && (
                      <p className="text-sm text-red-500">{errors.estimated_weight}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="container_quantity">Container Quantity *</Label>
                    <Input
                      id="container_quantity"
                      type="number"
                      min="1"
                      max="100"
                      value={data.container_quantity}
                      onChange={(e) => setData('container_quantity', parseInt(e.target.value))}
                      className={errors.container_quantity ? 'border-red-500' : ''}
                      placeholder="1"
                    />
                    {errors.container_quantity && (
                      <p className="text-sm text-red-500">{errors.container_quantity}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Additional Information */}
            <Card>
              <CardHeader>
                <CardTitle>Additional Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="special_instructions">Special Instructions</Label>
                  <Textarea
                    id="special_instructions"
                    value={data.special_instructions}
                    onChange={(e) => setData('special_instructions', e.target.value)}
                    className={errors.special_instructions ? 'border-red-500' : ''}
                    placeholder="Any special handling instructions..."
                    rows={3}
                    maxLength={1000}
                  />
                  <div className="flex justify-between">
                    {errors.special_instructions && (
                      <p className="text-sm text-red-500">{errors.special_instructions}</p>
                    )}
                    <p className="text-xs text-muted-foreground ml-auto">
                      {data.special_instructions.length}/1000
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Admin Notes</Label>
                  <Textarea
                    id="notes"
                    value={data.notes}
                    onChange={(e) => setData('notes', e.target.value)}
                    className={errors.notes ? 'border-red-500' : ''}
                    placeholder="Internal notes for this booking..."
                    rows={3}
                    maxLength={1000}
                  />
                  <div className="flex justify-between">
                    {errors.notes && (
                      <p className="text-sm text-red-500">{errors.notes}</p>
                    )}
                    <p className="text-xs text-muted-foreground ml-auto">
                      {data.notes.length}/1000
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Unsaved changes alert */}
          {isDirty && (
            <Alert>
              <AlertDescription>
                You have unsaved changes. Make sure to save your changes before leaving this page.
              </AlertDescription>
            </Alert>
          )}

          {/* Form Actions */}
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={processing || isSubmitting}
                className="min-w-32"
              >
                {(processing || isSubmitting) ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-white" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Update Booking
                  </>
                )}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href={route('admin.bookings.index')}>
                  Cancel
                </Link>
              </Button>
            </div>
            
            <div className="text-sm text-muted-foreground">
              Last updated: {new Date(booking.updated_at).toLocaleString()}
            </div>
          </div>
        </form>
      </div>
    </AppSidebarLayout>
  );
}