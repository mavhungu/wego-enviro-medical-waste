import { Button } from '@/components/ui/button';
import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem, Practice } from '@/types';
import { Head, router } from '@inertiajs/react';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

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
  updated_at: string;
}

interface PageProps {
  booking: Booking;
}

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-purple-100 text-purple-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const wasteTypeLabels = {
  infectious: 'Infectious',
  pathological: 'Pathological',
  sharps: 'Sharps',
  pharmaceutical: 'Pharmaceutical',
  mixed: 'Mixed',
};

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
  },
];

export default function Show({booking}: PageProps){

  const handleDelete = () => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      router.delete(`/bookings/${booking.id}`);
    }
  };

  const canEdit = ['pending', 'confirmed'].includes(booking.status);
  const canCancel = ['pending', 'confirmed'].includes(booking.status);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Booking #${booking.id}`} />
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
          <div className="py-12">
            <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
              <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                <div className="p-6 bg-white border-b border-gray-200">
                  <div className="flex items-center gap-4 mb-6">
                    <Button
                      variant="ghost"
                      onClick={() => router.get('/bookings')}
                      className="flex items-center gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Bookings
                    </Button>
                    <h1 className="text-2xl font-semibold text-gray-900">
                      Booking #{booking.id}
                    </h1>
                    <Badge className={statusColors[booking.status as keyof typeof statusColors]}>
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Practice Information</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-gray-500">Practice Name</p>
                          <p className="text-base">{booking.practice.name}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">Address</p>
                          <p className="text-base">{booking.practice.address}</p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Pickup Details</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-gray-500">Pickup Date</p>
                          <p className="text-base">{new Date(booking.pickup_date).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">Pickup Time</p>
                          <p className="text-base">{booking.pickup_time}</p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Waste Information</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-gray-500">Waste Type</p>
                          <p className="text-base">{wasteTypeLabels[booking.waste_type as keyof typeof wasteTypeLabels]}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">Estimated Weight</p>
                          <p className="text-base">{booking.estimated_weight} kg</p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Booking Status</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-gray-500">Status</p>
                          <Badge className={statusColors[booking.status as keyof typeof statusColors]}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </Badge>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">Created</p>
                          <p className="text-base">{new Date(booking.created_at).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">Last Updated</p>
                          <p className="text-base">{new Date(booking.updated_at).toLocaleString()}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {booking.special_instructions && (
                    <Card className="mt-6">
                      <CardHeader>
                        <CardTitle>Special Instructions</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-base whitespace-pre-wrap">{booking.special_instructions}</p>
                      </CardContent>
                    </Card>
                  )}

                  <div className="mt-6 flex gap-4">
                    {canEdit && (
                      <Button
                        onClick={() => router.get(`/bookings/${booking.id}/edit`)}
                        className="flex items-center gap-2"
                      >
                        <Edit className="w-4 h-4" />
                        Edit Booking
                      </Button>
                    )}
                    {canCancel && (
                      <Button
                        variant="destructive"
                        onClick={handleDelete}
                        className="flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Cancel Booking
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
    </AppLayout>
  )
}
