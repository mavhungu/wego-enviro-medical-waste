import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem } from "@/types";
import { Head, Link, useForm } from "@inertiajs/react";


const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Show',
    href: '/dashboard',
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

export default function Show({ practice, breadcrumbs }: EditPracticeProps){

  const { data, setData, processing } = useForm({
    name: practice.name || '',
    registration_number: practice.registration_number || '',
    address: practice.address || '',
    phone: practice.phone || '',
    email: practice.email || '',
    type: practice.type || '',
    is_active: practice.is_active,
  });

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Business" />
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="practice_name">Practice Name</Label>
              <Input
                id="practice_name"
                value={data.name}
                onChange={(e) => setData('name', e.target.value)}
                disabled
              />
            </div>

            <div>
              <Label htmlFor="registration_number">Registration Number</Label>
              <Input
                id="registration_number"
                value={data.registration_number}
                onChange={(e) => setData('registration_number', e.target.value)}
                disabled
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                value={data.address}
                onChange={(e) => setData('address', e.target.value)}
                disabled
              />
            </div>

            <div>
              <Label htmlFor="phone_number">Phone Number</Label>
              <Input
                id="phone_number"
                value={data.phone}
                onChange={(e) => setData('phone', e.target.value)}
                disabled
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={data.email}
                onChange={(e) => setData('email', e.target.value)}
                disabled
              />
            </div>

            <div>
              <Label htmlFor="practice_type">Practice Type</Label>
              <Input
                id="practice"
                value={data.type}
                disabled
              />
            </div>

            <div>
              <Label htmlFor="practice_status">Practice Status</Label>
              <Input
                value={data.is_active ? 'active' : 'inactive'}
                disabled
              />
            </div>

            <div className="md:col-span-2">
              <Link
                href={route('practices.index')}
                className="w-full md:w-auto bg-gradient-to-r rounded-lg px-6 py-3 from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
              >
                ← Back to Practices
              </Link>
            </div>
          </div>
        </div>
    </AppLayout>
  )
}
