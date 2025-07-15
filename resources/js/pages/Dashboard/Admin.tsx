import { Button, buttonVariants } from "@/components/ui/button";
import AppLayout from "@/layouts/app-layout";
import { Booking, BreadcrumbItem, User } from "@/types";
import { Head, Link } from "@inertiajs/react";
import { Calendar, CheckCircle, Clock, Plus, Trash2, Users } from "lucide-react";

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
  },
];

interface AdminDashboardProps {
  user: User;
  stats: {
    total_users: number;
    total_practices: number;
    total_bookings: number;
    pending_bookings: number;
  };
  recentBookings: Booking[];
  recent_users: User[];
}

export default function Admin({ user, stats, recentBookings, recent_users }: AdminDashboardProps) {
  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Dashboard" />
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
          <div className="flex flex-end justify-end">
            <div>
              <Button asChild>
                <Link className={buttonVariants({ variant: 'outline' })} href=""><Plus/>Create Admin Collection</Link>
              </Button>
            </div>
          </div>
          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">
            <div className="overflow-hidden rounded-lg bg-white shadow">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Calendar className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="truncate text-sm font-medium text-gray-500">Total Practice</dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.total_practices}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg bg-white shadow">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Trash2 className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="truncate text-sm font-medium text-gray-500">Waste Bookings</dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.total_bookings}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

              <div className="overflow-hidden rounded-lg bg-white shadow">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <CheckCircle className="h-6 w-6 text-green-400" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="truncate text-sm font-medium text-gray-500">Completed</dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {stats.total_bookings - stats.pending_bookings}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg bg-white shadow">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <Clock className="h-6 w-6 text-blue-400" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="truncate text-sm font-medium text-gray-500">Pending Collections</dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {stats.pending_bookings}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
              <div className="overflow-hidden rounded-lg bg-white shadow">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <Users className="h-6 w-6 text-blue-400" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="truncate text-sm font-medium text-gray-500">Total Users</dt>
                        <dd className="text-lg font-medium text-gray-900">

                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </div>


              {/* Quick Actions */}
                <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="overflow-hidden rounded-lg bg-white shadow">
                    <div className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">Recent Bookings</h3>
                          <p className="text-sm text-gray-500">Manage your practice procedures</p>
                        </div>
                        <Link
                          href={route('bookings.index')}
                          className="inline-flex items-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
                        >
                          View All
                        </Link>
                      </div>
                        <div className="mt-4">
                          {recentBookings.length > 0 ? (
                            recentBookings.slice(0, 5).map((booking) => (
                            <div
                              key={booking.id}
                              className="flex items-center justify-between py-2 border-b last:border-b-0"
                            >
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {booking.tracking_number ?? 'No Tracking #'}
                              </p>
                              <p className="text-xs text-gray-500">
                                {booking.practice?.name ?? 'No Practice'} - {booking.container_quantity}kg
                              </p>
                            </div>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              booking.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                              booking.status === 'collected' ? 'bg-green-100 text-green-800' :
                              booking.status === 'completed' ? 'bg-purple-100 text-purple-800' :
                              booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                              }`}>
                                {booking.status}
                            </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No recent bookings.</p>
                )}
                        </div>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-lg bg-white shadow">
                    <div className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">Recent Users</h3>
                          <p className="text-sm text-gray-500">Track waste collection requests</p>
                        </div>
                        <Link
                          href={route('admin.users.index')}
                          className="inline-flex items-center rounded-md border border-transparent bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700"
                        >
                          View All
                        </Link>
                      </div>
                      <div className="mt-4">
                        {recent_users.length > 0 ? (
                          recent_users.map((user) => (
                          <div key={user.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                            <div className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                                <span className="text-white font-semibold text-sm">
                                  {user.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                                <p className="text-sm text-gray-500 truncate">{user.email}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-gray-500">
                                  {new Date(user.created_at).toLocaleDateString()}
                                </p>
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                  user.is_active
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {user.is_active ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                            </div>
                          </div>
                        )) ) : (
                          <p className="text-gray-500 text-center py-4">
                            No recent users
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
        </div>
    </AppLayout>
  )
}
