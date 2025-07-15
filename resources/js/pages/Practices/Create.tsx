import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem } from "@/types";
import { Head, useForm } from "@inertiajs/react";

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Add practice',
    href: '/practice',
  },
];

export default function Create(){
  
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '',
    registration_number: '',
    address: '',
    phone: '',
    email: '',
    type: '',
    practice_status: 'active',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(route('practices.store')); // ensure this route exists in your Laravel backend
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Add New Practice" />
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
          {/*<div className="max-w-3xl mx-auto px-6 py-12 bg-white dark:bg-gray-900 shadow-md rounded-xl">*/}
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-6">Add New Practice</h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Practice Name */}
          <div>
            <Label htmlFor="practice_name">Practice Name</Label>
            <Input
              id="practice_name"
              type="text"
              value={data.name}
              onChange={e => setData('name', e.target.value)}
              className="mt-1"
            />
            {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
          </div>

          {/* Registration Number */}
          <div>
            <Label htmlFor="registration_number">Registration Number</Label>
            <Input
              id="registration_number"
              type="text"
              value={data.registration_number}
              onChange={e => setData('registration_number', e.target.value)}
              className="mt-1"
            />
            {errors.registration_number && <p className="text-sm text-red-600">{errors.registration_number}</p>}
          </div>

          {/* Address */}
          <div className="md:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              rows={3}
              value={data.address}
              onChange={e => setData('address', e.target.value)}
              className="mt-1"
            />
            {errors.address && <p className="text-sm text-red-600">{errors.address}</p>}
          </div>

          {/* Phone */}
          <div>
            <Label htmlFor="phone_number">Phone Number</Label>
            <Input
              id="phone_number"
              type="text"
              value={data.phone}
              onChange={e => setData('phone', e.target.value)}
              className="mt-1"
            />
            {errors.phone && <p className="text-sm text-red-600">{errors.phone}</p>}
          </div>

          {/* Email */}
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={data.email}
              onChange={e => setData('email', e.target.value)}
              className="mt-1"
            />
            {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
          </div>

          {/* Type */}
          <div>
            <Label htmlFor="practice_type">Practice Type</Label>
            <Select
              onValueChange={(value) => setData('type', value)}
              value={data.type}
            >
              <SelectTrigger className="mt-1 w-full">
                <SelectValue placeholder="Select practice type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hospital">Hospital</SelectItem>
                <SelectItem value="clinic">Clinic</SelectItem>
                <SelectItem value="dental">Dental</SelectItem>
                <SelectItem value="laboratory">Laboratory</SelectItem>
                <SelectItem value="pharmacy">Pharmacy</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && <p className="text-sm text-red-600">{errors.type}</p>}
          </div>

          {/* Status */}
          <div>
            <Label htmlFor="practice_status">Practice Status</Label>
            <Select
              onValueChange={(value) => setData('practice_status', value)}
              value={data.practice_status}
            >
              <SelectTrigger className="mt-1 w-full">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            {errors.practice_status && <p className="text-sm text-red-600">{errors.practice_status}</p>}
          </div>

          {/* Submit Button */}
          <div className="md:col-span-2">
            <Button
              type="submit"
              className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
              disabled={processing}
            >
              {processing ? 'Saving...' : 'Add Practice'}
            </Button>
          </div>
        </form>
      </div>
        {/*</div>*/}
    </AppLayout>
  )
}
