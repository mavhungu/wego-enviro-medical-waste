import { Button, buttonVariants } from "@/components/ui/button";
import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem, Practice } from "@/types";
import { Head, Link, router } from "@inertiajs/react";
import { Edit, Eye, Plus, Trash2 } from "lucide-react";
import { ReactNode } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Practices',
    href: '/practices',
  },
];

export default function Index({practices}:{practices:{
    prev_page_url: any;
    current_page: ReactNode;
    last_page: ReactNode;
    next_page_url: any;data:Practice[]
  }}){

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this business?')) {
      router.delete(`/business/${id}`);
    }
  };

  const getStatusColor = (status: boolean) => {
    switch (status) {
      case true:
        return 'bg-green-200 text-green-900 dark:bg-green-800 dark:text-green-100';
      case false:
        return 'bg-red-200 text-red-900 dark:bg-red-800 dark:text-red-100';
      default:
        return 'bg-gray-200 text-gray-900 dark:bg-gray-800 dark:text-gray-100';
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Business" />
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
          <div className="flex flex-end justify-end">
            <div>
              <Button asChild>
                <Link className={buttonVariants({ variant: 'outline' })} href={route('practices.create')}><Plus/>Add Practice</Link>
              </Button>
            </div>
          </div>
          {
            practices.data.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-lg text-gray-500">No practice found.</p>
                <Button onClick={() => router.get('/practices/create')} className="mt-4">
                  Add Your First Practice
                </Button>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-lg shadow bg-white dark:bg-gray-800">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Practice Name</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Reg. Number</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Address</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Phone</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Email</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Type</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {practices.data.map((practice) => (
                      <tr key={practice.id}>
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-200">{practice.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{practice.registration_number}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{practice.address}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{practice.phone}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{practice.email}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{practice.type.charAt(0).toUpperCase() + practice.type.slice(1)}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium ${getStatusColor(practice.is_active)}`}>
                            {practice.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                          <div className="flex space-x-2">
                            <Link href={route('practices.show', practice.id)} className="text-indigo-600 hover:text-indigo-900">
                              <Eye className="h-4 w-4" />
                            </Link>
                            <Link href={route('practices.edit', practice.id)} className="text-green-600 hover:text-green-900">
                              <Edit className="h-4 w-4" />
                            </Link>
                            <button onClick={() => handleDelete(1)} className="text-red-600 hover:text-red-900">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex justify-between items-center mt-4">
                  {practices.prev_page_url && (
                    <Link href={practices.prev_page_url} className="px-4 py-2 bg-gray-200 rounded">
                      Previous
                    </Link>
                  )}
                  <span className="text-sm text-gray-600">
                    Page {practices.current_page} of {practices.last_page}
                  </span>
                  {practices.next_page_url && (
                    <Link href={practices.next_page_url} className="px-4 py-2 bg-gray-200 rounded">
                      Next
                    </Link>
                  )}
                </div>
              </>
            )
          }
        </div>
    </AppLayout>
  )
}
