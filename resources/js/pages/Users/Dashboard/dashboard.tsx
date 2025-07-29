import { BookingStatusBadgeCustom } from '@/components/ui/BadgeStatus';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Booking, User, type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Separator } from '@radix-ui/react-separator';
import { Calendar, CheckCircle, Clock, Trash2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
  },
];

interface DashboardProps {
  user: User;
  stats: {
    total_practices: number;
    active_bookings: number;
    completed_bookings: number;
  };
  recentBookings: Booking[];
}

export default function Dashboard({ stats, recentBookings }: DashboardProps) {
  
  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Dashboard" />
      <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="bg-card overflow-hidden rounded-lg border shadow-sm">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Calendar className="text-muted-foreground hover:text-foreground h-6 w-6 transition-colors duration-200" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-muted-foreground truncate text-sm font-medium">Total Practice</dt>
                    <dd className="text-foreground text-lg font-medium">{stats.total_practices}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-card overflow-hidden rounded-lg border shadow-sm">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Trash2 className="h-6 w-6 text-red-500 transition-colors duration-200 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-muted-foreground truncate text-sm font-medium">Waste Bookings</dt>
                    <dd className="text-foreground text-lg font-medium">{stats.active_bookings + stats.completed_bookings}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-card overflow-hidden rounded-lg border shadow-sm">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-6 w-6 text-green-500 transition-colors duration-200 hover:text-green-600 dark:text-green-400 dark:hover:text-green-300" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-muted-foreground truncate text-sm font-medium">Completed</dt>
                    <dd className="text-foreground text-lg font-medium">{stats.completed_bookings}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-card overflow-hidden rounded-lg border shadow-sm">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Clock className="h-6 w-6 text-blue-500 transition-colors duration-200 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-muted-foreground truncate text-sm font-medium">Pending Collections</dt>
                    <dd className="text-foreground text-lg font-medium">{stats.active_bookings}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            {recentBookings.length > 0 ? (
              <div className="space-y-4">
                {recentBookings.map((booking, index) => (
                  <div key={booking.id}>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">{booking.practice?.name ?? 'N/A'}</p>
                          <div className="text-sm text-gray-500">{booking.practice?.address}</div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-muted-foreground text-sm">Status:</span>
                          <BookingStatusBadgeCustom status={booking.status}/>
                        </div>
                      </div>
                      <p className="text-muted-foreground text-sm">{new Date(booking.created_at).toLocaleDateString()}</p>
                    </div>
                    {index < recentBookings.length - 1 && <Separator className="mt-4" />}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No recent bookings found.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
