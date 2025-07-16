import { Head } from '@inertiajs/react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Editing practice',
    href: '/admin/bookings',
  },
];

export default function Create() {
  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="Users Management" />
      <div className="flex h-full flex-1 flex-col gap-4 p-4">
      </div>
    </AppSidebarLayout>
  )
}
