import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import AppSidebarLayout from "@/layouts/app/app-sidebar-layout";
import { Booking, BreadcrumbItem, Practice } from "@/types";
import { Head, router } from "@inertiajs/react";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@radix-ui/react-select";
import { Search } from "lucide-react";
import { useState } from "react";

interface BookingProps {
  bookings: {
    data: Booking[];
    links: any[];
    meta: any;
  };
  stats: {
    total: number;
    pending: number;
    confirmed: number;
    collected: number;
    completed: number;
    cancelled: number;
  };
  practices: Practice[];
  wasteTypes: string[];
  statuses: string[];
  filters: {
    search?: string;
    status?: string;
    waste_type?: string;
    pickup_date_from?: string;
    pickup_date_to?: string;
    practice_id?: string;
  };
  sorting: {
    sort_by?: string;
    sort_direction?: string;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Bookings',
    href: '/admin/bookings',
  },
];

export default function CopyPracticeIndex({bookings, practices, statuses, wasteTypes, filters }:BookingProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(route('admin.bookings.index'),{ 
      search: search || undefined,
     },
      {
        preserveState: true,
        preserveScroll: true,
      },
    );
  };

  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="Users Management" />
      <div className="flex h-full flex-1 flex-col gap-4 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">
              Users Management
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Manage all users in your system
            </p>
          </div>
        </div>

          <Card>
            <CardHeader>
              <CardTitle>Search & Filter</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="flex gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search by name or email..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Users</SelectItem>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="unverified">Unverified</SelectItem>
                  </SelectContent>
                </Select>

                <Button type="submit">Search</Button>
              </form>
            </CardContent>
          </Card>
      </div>
    </AppSidebarLayout>
  )
}