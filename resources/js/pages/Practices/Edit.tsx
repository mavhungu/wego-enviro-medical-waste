import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem } from "@/types";
import { Head, useForm } from "@inertiajs/react";
import { ArrowLeft } from 'lucide-react';


const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Editing practice',
    href: '/practices',
  },
];

type Practice = {
  id: number;
  name: string;
  registration_number: string;
  address: string;
  phone: string;
  email: string;
  type: string;
  is_active: boolean;
};

interface EditPracticeProps {
  practice: Practice;
  breadcrumbs: BreadcrumbItem[];
}

export default function Edit({ practice, breadcrumbs }: EditPracticeProps){

  const { data, setData, put, processing, errors } = useForm({
    name: practice.name || '',
    registration_number: practice.registration_number || '',
    address: practice.address || '',
    phone: practice.phone || '',
    email: practice.email || '',
    type: practice.type || '',
    is_active: practice.is_active,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    put(route('practices.update', practice.id));
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Edit Practice" />
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              onClick={() => window.history.back()}
              className="flex items-center gap-2 hover:cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">Editing <span className={"text-amber-600"}>{data.name}</span> Practice</h1>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="practice_name">Practice Name</Label>
              <Input
                id="practice_name"
                value={data.name}
                onChange={(e) => setData('name', e.target.value)}
              />
              {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
            </div>

            <div>
              <Label htmlFor="registration_number">Registration Number</Label>
              <Input
                id="registration_number"
                value={data.registration_number}
                onChange={(e) => setData('registration_number', e.target.value)}
              />
              {errors.registration_number && <p className="text-sm text-red-600">{errors.registration_number}</p>}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                value={data.address}
                onChange={(e) => setData('address', e.target.value)}
              />
              {errors.address && <p className="text-sm text-red-600">{errors.address}</p>}
            </div>

            <div>
              <Label htmlFor="phone_number">Phone Number</Label>
              <Input
                id="phone_number"
                value={data.phone}
                onChange={(e) => setData('phone', e.target.value)}
              />
              {errors.phone && <p className="text-sm text-red-600">{errors.phone}</p>}
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={data.email}
                onChange={(e) => setData('email', e.target.value)}
              />
              {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
            </div>

            <div>
              <Label htmlFor="practice_type">Practice Type</Label>
              <Select
                onValueChange={(value) => setData('type', value)}
                value={data.type}
              >
                <SelectTrigger>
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

            <div>
              <Label htmlFor="practice_status">Practice Status</Label>
              <Select
                onValueChange={(value) => setData('is_active', value === 'active')}
                value={data.is_active ? 'active' : 'inactive'}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              {errors.is_active && <p className="text-sm text-red-600">{errors.is_active}</p>}
            </div>

            <div className="md:col-span-2">
              <Button
                type="submit"
                disabled={processing}
                className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
              >
                {processing ? 'Updating...' : 'Update Practice'}
              </Button>
            </div>
          </form>
        </div>
    </AppLayout>
  )
}
