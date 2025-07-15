import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem, User } from '@/types';
import { Head, Link, useForm } from "@inertiajs/react";
import { ArrowLeft, Save, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';

interface UserEditProps {
  user: User;
}

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Users',
    href: '/admin/users',
  },
  {
    title: 'Edit User',
    href: '#',
  },
];

export default function Edit({ user }: UserEditProps){
  const { data, setData, put, processing, errors } = useForm({
    name: user.name || '',
    email: user.email || '',
    phone: user.phone || '',
    address: user.address || '',
    role: user.role || 'user',
    is_active: user.is_active ?? true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    put(route('admin.users.update', user.id));
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Edit User: ${user.name}`} />
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={route('admin.users.show', user.id)}>
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to User
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">
                  Edit User
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Update user information and settings
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Form */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <UserIcon className="w-5 h-5" />
                      Basic Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          value={data.name}
                          onChange={(e) => setData('name', e.target.value)}
                          placeholder="Enter full name"
                          className={errors.name ? 'border-red-500' : ''}
                        />
                        {errors.name && (
                          <p className="text-sm text-red-500">{errors.name}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          type="email"
                          value={data.email}
                          onChange={(e) => setData('email', e.target.value)}
                          placeholder="Enter email address"
                          className={errors.email ? 'border-red-500' : ''}
                        />
                        {errors.email && (
                          <p className="text-sm text-red-500">{errors.email}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          value={data.phone}
                          onChange={(e) => setData('phone', e.target.value)}
                          placeholder="Enter phone number"
                          className={errors.phone ? 'border-red-500' : ''}
                        />
                        {errors.phone && (
                          <p className="text-sm text-red-500">{errors.phone}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="role">Role</Label>
                        <Select value={data.role} onValueChange={(value) => setData('role', value)}>
                          <SelectTrigger className={errors.role ? 'border-red-500' : ''}>
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="user">User</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                        {errors.role && (
                          <p className="text-sm text-red-500">{errors.role}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Address</Label>
                      <Input
                        id="address"
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        placeholder="Enter address"
                        className={errors.address ? 'border-red-500' : ''}
                      />
                      {errors.address && (
                        <p className="text-sm text-red-500">{errors.address}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Account Status</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label htmlFor="is_active">Active Status</Label>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {data.is_active ? 'User can login and access the system' : 'User account is disabled'}
                        </p>
                      </div>
                      <Switch
                        id="is_active"
                        checked={data.is_active}
                        onCheckedChange={(checked) => setData('is_active', checked)}
                      />
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label>Account Information</Label>
                      <div className="text-sm space-y-1">
                        <p className="flex justify-between">
                          <span>User ID:</span>
                          <span className="font-medium">#{user.id}</span>
                        </p>
                        <p className="flex justify-between">
                          <span>Email Verified:</span>
                          <span className={`font-medium ${user.email_verified_at ? 'text-green-600' : 'text-red-600'}`}>
                          {user.email_verified_at ? 'Yes' : 'No'}
                        </span>
                        </p>
                        <p className="flex justify-between">
                          <span>Created:</span>
                          <span className="font-medium">
                          {new Date(user.created_at).toLocaleDateString()}
                        </span>
                        </p>
                        <p className="flex justify-between">
                          <span>Last Updated:</span>
                          <span className="font-medium">
                          {new Date(user.updated_at).toLocaleDateString()}
                        </span>
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button type="submit" className="w-full" disabled={processing}>
                      <Save className="w-4 h-4 mr-2" />
                      {processing ? 'Saving...' : 'Save Changes'}
                    </Button>

                    <Link href={route('admin.users.show', user.id)} className="block">
                      <Button variant="outline" className="w-full">
                        Cancel
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </div>
            </div>
          </form>
        </div>
    </AppLayout>
  )
}
