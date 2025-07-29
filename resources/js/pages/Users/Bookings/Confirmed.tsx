import { Head, router } from '@inertiajs/react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Booking, BreadcrumbItem } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Plus } from 'lucide-react';
import { BookingStatusBadge } from '@/components/ui/BadgeStatus';
import { Button } from '@/components/ui/button';

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Confirmed Booking',
    href: '/admin/bookings',
  },
];

export default function Confirmed({ bookings }: { bookings: { data: Booking[] } }) {
  console.log(bookings);
  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="Confirmed Booking" />
      <div className="flex h-full flex-1 flex-col gap-4 p-4">
        {bookings.data.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No confirmed bookings found</p>
              <p className="text-muted-foreground mb-4">
                You have no confirmed collection bookings yet.
              </p>
              <Button onClick={() => router.get('/bookings/create')}>
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Booking
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {bookings.data.map((booking) => (
              <Card key={booking.id}>
                <CardHeader>
                  <CardTitle>{booking.practice?.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p><strong>Date:</strong> {new Date(booking.pickup_date).toLocaleDateString()}</p>
                  <p><strong>Address:</strong> {booking.practice?.address}</p>
                  <p><strong>Waste Type:</strong> {booking.waste_type}</p>
                  <p>
                    <strong>Status:</strong>{' '}
                    <BookingStatusBadge status={booking.status} />
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppSidebarLayout>
  )
}