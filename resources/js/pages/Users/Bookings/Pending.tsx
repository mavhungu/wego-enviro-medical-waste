import { Head, router } from '@inertiajs/react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Booking, BreadcrumbItem } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, Plus } from 'lucide-react';
import { BookingStatusBadge } from '@/components/ui/BadgeStatus';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
  },
  {
    title: 'Bookings',
    href: '/admin/bookings',
  },
  {
    title: 'Pending',
    href: '/admin/bookings/pending',
  },
];

export default function Pending({ bookings }: { bookings: { data: Booking[] } }) {
  console.log(bookings);
  
  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="Pending Bookings" />
      <div className="flex h-full flex-1 flex-col gap-4 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Pending Bookings</h1>
            <p className="text-muted-foreground">
              Manage bookings awaiting confirmation
            </p>
          </div>
          <Button onClick={() => router.get('/bookings/create')}>
            <Plus className="mr-2 h-4 w-4" />
            New Booking
          </Button>
        </div>
        
        <Separator />

        {bookings.data.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No pending bookings found</p>
              <p className="text-muted-foreground mb-4">
                You have no pending collection bookings yet.
              </p>
              <Button onClick={() => router.get('/bookings/create')}>
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Booking
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {bookings.data.map((booking) => (
              <Card key={booking.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{booking.practice?.name}</span>
                    <BookingStatusBadge status={booking.status} />
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date:</span>
                      <span className="font-medium">
                        {new Date(booking.pickup_date).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Time:</span>
                      <span className="font-medium">{booking.pickup_time}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Waste Type:</span>
                      <span className="font-medium capitalize">{booking.waste_type}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Weight:</span>
                      <span className="font-medium">{booking.estimated_weight} kg</span>
                    </div>
                    
                    {booking.practice?.address && (
                      <div className="pt-2 border-t">
                        <span className="text-muted-foreground text-xs">Address:</span>
                        <p className="text-sm mt-1">{booking.practice.address}</p>
                      </div>
                    )}
                    
                    {booking.special_instructions && (
                      <div className="pt-2 border-t">
                        <span className="text-muted-foreground text-xs">Instructions:</span>
                        <p className="text-sm mt-1">{booking.special_instructions}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2 pt-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => router.get(`/bookings/${booking.id}`)}
                    >
                      View Details
                    </Button>
                    <Button 
                      size="sm" 
                      className="flex-1"
                      onClick={() => router.get(`/bookings/${booking.id}/edit`)}
                    >
                      Edit
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppSidebarLayout>
  );
}