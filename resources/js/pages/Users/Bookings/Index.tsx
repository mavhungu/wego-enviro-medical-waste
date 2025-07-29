import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Edit, Eye, Plus, Trash2, MoreHorizontal, Calendar, Clock, Package, Weight } from 'lucide-react';
import { useState } from 'react';

interface Practice {
  id: number;
  name: string;
  address: string;
}

interface Booking {
  id: number;
  practice: Practice;
  pickup_date: string;
  pickup_time: string;
  waste_type: string;
  estimated_weight: number;
  status: string;
  special_instructions?: string;
  created_at: string;
}

interface PageProps {
  bookings: {
    data: Booking[];
    links: [];
    meta: string;
  };
}

const wasteTypeLabels = {
  infectious: 'Infectious',
  pathological: 'Pathological',
  sharps: 'Sharps',
  pharmaceutical: 'Pharmaceutical',
  mixed: 'Mixed',
};

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Bookings',
    href: '/booking',
  },
];

export default function Index({ bookings }: PageProps) {
  const [processingId, setProcessingId] = useState<number | null>(null);

  const handleDelete = (id: number) => {
    setProcessingId(id);
    router.delete(`/bookings/${id}`, {
      onFinish: () => setProcessingId(null),
    });
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'pending':
        return 'secondary';
      case 'completed':
        return 'default';
      case 'cancelled':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Bookings" />
      <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">My Bookings</h1>
            <p className="text-muted-foreground">
              Manage your medical waste collection bookings
            </p>
          </div>
          <div>
            <Button asChild>
              <Link href={route('bookings.create')}>
                <Plus className="mr-2 h-4 w-4" />
                Create Collection
              </Link>
            </Button>
          </div>
        </div>

        <Separator />

        {bookings.data.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No bookings found</p>
              <p className="text-muted-foreground mb-4">
                You haven't created any collection bookings yet.
              </p>
              <Button onClick={() => router.get('/bookings/create')}>
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Booking
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {bookings.data.map((booking) => (
              <Card key={booking.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{booking.practice.name}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {booking.practice.address}
                      </p>
                    </div>
                    <Badge variant={getStatusVariant(booking.status)}>
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="mr-2 h-3 w-3" />
                        Pickup Date
                      </div>
                      <p className="text-sm font-medium">
                        {new Date(booking.pickup_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Clock className="mr-2 h-3 w-3" />
                        Pickup Time
                      </div>
                      <p className="text-sm font-medium">{booking.pickup_time}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Package className="mr-2 h-3 w-3" />
                        Waste Type
                      </div>
                      <p className="text-sm font-medium">
                        {wasteTypeLabels[booking.waste_type as keyof typeof wasteTypeLabels]}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Weight className="mr-2 h-3 w-3" />
                        Est. Weight
                      </div>
                      <p className="text-sm font-medium">{booking.estimated_weight} kg</p>
                    </div>
                  </div>

                  {booking.special_instructions && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Special Instructions</p>
                      <p className="text-sm">{booking.special_instructions}</p>
                    </div>
                  )}

                  <Separator />

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                      Created {new Date(booking.created_at).toLocaleDateString()}
                    </p>
                    
                    <div className="flex items-center space-x-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={route('bookings.show', booking.id)}>
                                <Eye className="h-4 w-4" />
                              </Link>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>View booking details</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>

                      {['pending', 'confirmed'].includes(booking.status) && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={route('bookings.edit', booking.id)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Booking
                              </Link>
                            </DropdownMenuItem>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem 
                                  onSelect={(e) => e.preventDefault()}
                                  className="text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Cancel Booking
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Cancel Booking</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to cancel this booking? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Keep Booking</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(booking.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    disabled={processingId === booking.id}
                                  >
                                    {processingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}