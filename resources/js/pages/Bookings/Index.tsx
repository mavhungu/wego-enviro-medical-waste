import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Edit, Eye, Plus, Trash2 } from 'lucide-react';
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
    links: any[];
    meta: any;
  };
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
    title: 'Bookings',
    href: '/booking',
  },
];

export default function Index({ bookings }: PageProps) {
  const [processingId, setProcessingId] = useState<number | null>(null);

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      setProcessingId(id);
      router.delete(`/bookings/${id}`, {
        onFinish: () => setProcessingId(null),
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100';
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Bookings" />
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4 text-[#1b1b18] dark:bg-[#0a0a0a]">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">My Bookings</h1>
            <div>
              <Button asChild>
                <Link className={buttonVariants({ variant: 'outline' })} href={route('bookings.create')}>
                  <Plus />
                  Create Collection
                </Link>
              </Button>
            </div>
          </div>

          {bookings.data.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-lg text-gray-500">No bookings found.</p>
              <Button onClick={() => router.get('/bookings/create')} className="mt-4">
                Create Your First Booking
              </Button>
            </div>
          ) : (
            <div className="mt-4 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {bookings.data.map((booking) => (
                  <div key={booking.id} className="bg-white border rounded-xl shadow-md p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-lg font-semibold">{booking.practice.name}</h3>
                        <p className="text-sm text-gray-600">{booking.practice.address}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded font-medium ${getStatusColor(booking.status)}`}>
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </span>
                    </div>
                    <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Pickup Date</p>
                        <p className="text-sm">{new Date(booking.pickup_date).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Pickup Time</p>
                        <p className="text-sm">{booking.pickup_time}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Waste Type</p>
                        <p className="text-sm">{wasteTypeLabels[booking.waste_type as keyof typeof wasteTypeLabels]}</p>
                      </div>
                    </div>
                    <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Estimated Weight</p>
                        <p className="text-sm">{booking.estimated_weight} kg</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Created</p>
                        <p className="text-sm">{new Date(booking.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    {booking.special_instructions && (
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-500">Special Instructions</p>
                        <p className="text-sm">{booking.special_instructions}</p>
                      </div>
                    )}
                    <div className="flex space-x-2 mt-4">
                      <Link href={route('bookings.show', booking.id)} className="text-indigo-600 hover:text-indigo-900">
                        <Eye className="h-4 w-4" />
                      </Link>
                      {['pending', 'confirmed'].includes(booking.status) && (
                        <>
                          <Link href={route('bookings.edit', booking.id)} className="text-green-600 hover:text-green-900">
                            <Edit className="h-4 w-4" />
                          </Link>
                          <button onClick={() => handleDelete(booking.id)} className="text-red-600 hover:text-red-900">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
    </AppLayout>
  );
}
