import { Head } from '@inertiajs/react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { BreadcrumbItem } from '@/types';


const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Practice',
    href: '/admin/practices',
  },
];
export default function Index(){
  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="Users Management" />
    </AppSidebarLayout>
  )
}
