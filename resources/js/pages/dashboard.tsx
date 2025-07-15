import AppLayout from '@/layouts/app-layout';
import { Booking, User, type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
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

export default function Dashboard({ user, stats, recentBookings }: DashboardProps) {
  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Dashboard" />
      <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="overflow-hidden rounded-lg bg-card shadow-sm border">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Calendar className="h-6 w-6 text-muted-foreground hover:text-foreground transition-colors duration-200" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="truncate text-sm font-medium text-muted-foreground">Total Practice</dt>
                    <dd className="text-lg font-medium text-foreground">{stats.total_practices}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg bg-card shadow-sm border">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Trash2 className="h-6 w-6 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 transition-colors duration-200" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="truncate text-sm font-medium text-muted-foreground">Waste Bookings</dt>
                    <dd className="text-lg font-medium text-foreground">{stats.active_bookings + stats.completed_bookings}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg bg-card shadow-sm border">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-6 w-6 text-green-500 hover:text-green-600 dark:text-green-400 dark:hover:text-green-300 transition-colors duration-200" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="truncate text-sm font-medium text-muted-foreground">Completed</dt>
                    <dd className="text-lg font-medium text-foreground">{stats.completed_bookings}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg bg-card shadow-sm border">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Clock className="h-6 w-6 text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 transition-colors duration-200" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="truncate text-sm font-medium text-muted-foreground">Pending Collections</dt>
                    <dd className="text-lg font-medium text-foreground">{stats.active_bookings}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg bg-white p-5 shadow">
          <h2 className="mb-4 text-lg font-semibold">Recent Bookings</h2>
          {recentBookings.length > 0 ? (
            <ul className="divide-y divide-gray-200">
              {recentBookings.map((booking) => (
                <li key={booking.id} className="py-2">
                  <div className="flex justify-between">
                    <div>
                      <p className="font-medium text-gray-700">{booking.practice?.name ?? 'N/A'}</p>
                      <p className="text-sm text-gray-500">Status: {booking.status}</p>
                    </div>
                    <p className="text-sm text-gray-400">{new Date(booking.created_at).toLocaleDateString()}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">No recent bookings found.</p>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
