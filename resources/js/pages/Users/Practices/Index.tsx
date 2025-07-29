import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";
import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem, Practice } from "@/types";
import { Head, Link, router } from "@inertiajs/react";
import { Edit, Eye, Plus, Trash2, CheckCircle, XCircle, ChevronUp, ChevronDown } from "lucide-react";
import { ReactNode, useState, useMemo } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Practices',
    href: '/practices',
  },
];

type SortField = 'name' | 'registration_number' | 'address' | 'phone' | 'email' | 'type' | 'is_active';
type SortDirection = 'asc' | 'desc';

export default function Index({practices}:{practices:{
    prev_page_url: string;
    current_page: ReactNode;
    last_page: ReactNode;
    next_page_url: string;
    data: Practice[]
  }}){

  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const handleDelete = (id: number) => {
    router.delete(`/business/${id}`);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedPractices = useMemo(() => {
    return [...practices.data].sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      // Handle different data types
      if (sortField === 'is_active') {
        aValue = aValue ? 1 : 0;
        bValue = bValue ? 1 : 0;
      } else if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) {
        return sortDirection === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [practices.data, sortField, sortDirection]);

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <div className="w-4 h-4" />; // Placeholder for alignment
    }
    return sortDirection === 'asc' ? 
      <ChevronUp className="w-4 h-4" /> : 
      <ChevronDown className="w-4 h-4" />;
  };

  const getStatusBadge = (status: boolean) => {
    if (status) {
      return (
        <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100/80 dark:bg-green-900 dark:text-green-200">
          <CheckCircle className="w-3 h-3 mr-1" />
          Active
        </Badge>
      );
    } else {
      return (
        <Badge variant="destructive" className="bg-red-100 text-red-800 hover:bg-red-100/80 dark:bg-red-900 dark:text-red-200">
          <XCircle className="w-3 h-3 mr-1" />
          Inactive
        </Badge>
      );
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Practices" />
      <div className="flex h-full flex-1 flex-col gap-6 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Practices</h1>
            <p className="text-muted-foreground">
              Manage your medical practices and facilities
            </p>
          </div>
          <Button asChild>
            <Link href={route('practices.create')}>
              <Plus className="w-4 h-4 mr-2" />
              Add Practice
            </Link>
          </Button>
        </div>

        <Separator />

        {practices.data.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
                <Plus className="w-8 h-8 text-muted-foreground" />
              </div>
              <CardTitle className="mb-2">No practices found</CardTitle>
              <p className="text-muted-foreground mb-4">
                Get started by adding your first practice
              </p>
              <Button onClick={() => router.get('/practices/create')}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Practice
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>All Practices ({practices.data.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        <Button 
                          variant="ghost" 
                          className="h-auto p-0 font-semibold hover:bg-transparent"
                          onClick={() => handleSort('name')}
                        >
                          <div className="flex items-center gap-1">
                            Practice Name
                            {getSortIcon('name')}
                          </div>
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button 
                          variant="ghost" 
                          className="h-auto p-0 font-semibold hover:bg-transparent"
                          onClick={() => handleSort('registration_number')}
                        >
                          <div className="flex items-center gap-1">
                            Reg. Number
                            {getSortIcon('registration_number')}
                          </div>
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button 
                          variant="ghost" 
                          className="h-auto p-0 font-semibold hover:bg-transparent"
                          onClick={() => handleSort('address')}
                        >
                          <div className="flex items-center gap-1">
                            Address
                            {getSortIcon('address')}
                          </div>
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button 
                          variant="ghost" 
                          className="h-auto p-0 font-semibold hover:bg-transparent"
                          onClick={() => handleSort('phone')}
                        >
                          <div className="flex items-center gap-1">
                            Phone
                            {getSortIcon('phone')}
                          </div>
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button 
                          variant="ghost" 
                          className="h-auto p-0 font-semibold hover:bg-transparent"
                          onClick={() => handleSort('email')}
                        >
                          <div className="flex items-center gap-1">
                            Email
                            {getSortIcon('email')}
                          </div>
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button 
                          variant="ghost" 
                          className="h-auto p-0 font-semibold hover:bg-transparent"
                          onClick={() => handleSort('type')}
                        >
                          <div className="flex items-center gap-1">
                            Type
                            {getSortIcon('type')}
                          </div>
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button 
                          variant="ghost" 
                          className="h-auto p-0 font-semibold hover:bg-transparent"
                          onClick={() => handleSort('is_active')}
                        >
                          <div className="flex items-center gap-1">
                            Status
                            {getSortIcon('is_active')}
                          </div>
                        </Button>
                      </TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedPractices.map((practice) => (
                      <TableRow key={practice.id}>
                        <TableCell className="font-medium">{practice.name}</TableCell>
                        <TableCell>{practice.registration_number}</TableCell>
                        <TableCell>{practice.address}</TableCell>
                        <TableCell>{practice.phone}</TableCell>
                        <TableCell>{practice.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {practice.type.charAt(0).toUpperCase() + practice.type.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(practice.is_active)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={route('practices.show', practice.id)}>
                                <Eye className="h-4 w-4" />
                              </Link>
                            </Button>
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={route('practices.edit', practice.id)}>
                                <Edit className="h-4 w-4" />
                              </Link>
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-900">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the practice
                                    and remove all associated data.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction 
                                    onClick={() => handleDelete(practice.id)}
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Pagination */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {practices.prev_page_url && (
                  <Button variant="outline" asChild>
                    <Link href={practices.prev_page_url}>Previous</Link>
                  </Button>
                )}
                {practices.next_page_url && (
                  <Button variant="outline" asChild>
                    <Link href={practices.next_page_url}>Next</Link>
                  </Button>
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                Page {practices.current_page} of {practices.last_page}
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  )
}