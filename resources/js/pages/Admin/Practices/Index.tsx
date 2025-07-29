import { Head, Link, router } from '@inertiajs/react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { BreadcrumbItem, Practice } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle,
  Edit,
  Eye,
  Search,
  Trash2,
  UserCheck,
  Users,
  UserX, XCircle, SearchX,
  Hospital
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button, buttonVariants } from '@/components/ui/button';
import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';


interface PaginatedPractices {
  data: Practice[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  links: Array<{
    url: string | null;
    label: string;
    active: boolean;
  }>;
}

interface UsersIndexProps {
  practices: PaginatedPractices;
  filters: {
    search?: string;
    status?: string;
    sort?: string;
    direction?: string;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Practice',
    href: '/admin/practices',
  },
];
export default function Index({practices, filters}: UsersIndexProps & { practices: PaginatedPractices}){
  const [search, setSearch] = useState(filters.search || '');
  const [status, setStatus] = useState(filters.status || 'all');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(route('admin.practices.index'), {
      search: search || undefined,
      status: status !== 'all' ? status : undefined,
      sort: filters.sort,
      direction: filters.direction,
    });
  };

  const handleSort = (column: string) => {
    const direction = filters.sort === column && filters.direction === 'asc' ? 'desc' : 'asc';
    router.get(route('admin.practices.index'), {
      ...filters,
      sort: column,
      direction,
    });
  };

  const getSortIcon = (column: string) => {
    if (filters.sort !== column) return <ArrowUpDown className="w-4 h-4" />;
    return filters.direction === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />;
  };

  const handleDelete = (practice: Practice) => {
    if (confirm(`Are you sure you want to delete ${practice.name}?`)) {
      router.delete(route('admin.practices.destroy', practice.id));
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="Admin Practice Management" />
        <div className="flex h-full flex-1 flex-col gap-4 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">
                Practice Management
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Manage all practices in your system
              </p>
            </div>
          </div>

          {/*<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{0}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Verified Users</CardTitle>
                <UserCheck className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{0}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Unverified Users</CardTitle>
                <UserX className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{0}</div>
              </CardContent>
            </Card>
          </div>*/}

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

                <Button type="submit" className={buttonVariants({variant: 'userGradient'})}><SearchX />Search</Button>
              </form>
            </CardContent>
          </Card>

          {/* Users Table */}
          <Card>
            <CardHeader>
              <CardTitle>Practices ({practices.total})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('Practices')}
                        className="h-auto p-0 font-semibold"
                      >
                        Practices {getSortIcon('Practices')}
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('email')}
                        className="h-auto p-0 font-semibold"
                      >
                        Email {getSortIcon('email')}
                      </Button>
                    </TableHead>
                    <TableHead>Phone number</TableHead>
                    <TableHead>Registration number</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('created_at')}
                        className="h-auto p-0 font-semibold"
                      >
                        Created {getSortIcon('created_at')}
                      </Button>
                    </TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {practices.data.map((practice) => (
                    <TableRow key={practice.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                                {practice.name}
                            </div>
                            <div className="text-sm text-gray-500">
                                {practice.address}
                            </div>
                        </div>
                        </div>
                      </TableCell>
                      <TableCell>{practice.email}</TableCell>
                      <TableCell>{practice.phone}</TableCell>
                      <TableCell>{practice.registration_number}</TableCell>
                      <TableCell>{practice.type}</TableCell>
                      <TableCell>
                        <Badge variant={practice.is_active ? 'default' : 'secondary'}>
                          {practice.is_active ? (
                            <>
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Active
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 mr-1" />
                              Inactive
                            </>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(practice.created_at)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Link href={route('admin.practices.show', practice.id)}>
                            <Button variant="ghost" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Link href={route('admin.practices.edit', practice.id)}>
                            <Button variant="ghost" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(practice)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {practices.data.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} className="py-8">
                          <div className="flex flex-col items-center justify-center">
                            <Hospital className="h-12 w-12 text-muted-foreground" />
                            <p className="mt-2 text-sm text-muted-foreground">
                              No {status === 'all' ? 'practice' : status + ' practice'} found
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                </TableBody>
              </Table>

              {/* Pagination */}
              {practices.last_page > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-gray-700">
                    Showing {((practices.current_page - 1) * practices.per_page) + 1} to{' '}
                    {Math.min(practices.current_page * practices.per_page, practices.total)} of{' '}
                    {practices.total} users
                  </div>
                  <div className="flex items-center gap-2">
                    {practices.links.map((link, index) => (
                      <Button
                        key={index}
                        variant={link.active ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => link.url && router.visit(link.url)}
                        disabled={!link.url}
                        dangerouslySetInnerHTML={{ __html: link.label }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

        </div>
    </AppSidebarLayout>
  )
}
