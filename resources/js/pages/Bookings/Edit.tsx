import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import AppLayout from "@/layouts/app-layout";
import { Booking, BreadcrumbItem, Practice } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { ArrowLeft, Boxes, Hospital, Package } from 'lucide-react';
import { FormEvent } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';


interface PageProps {
  booking: Booking;
  practices: Practice[];
}

interface FormData {
  practice_id: string;
  pickup_date: string;
  pickup_time: string;
  waste_type: string;
  estimated_weight: string;
  special_instructions: string;
}

const wasteTypes = [
  { value: 'infectious', label: 'Infectious' },
  { value: 'pathological', label: 'Pathological' },
  { value: 'sharps', label: 'Sharps' },
  { value: 'pharmaceutical', label: 'Pharmaceutical' },
  { value: 'mixed', label: 'Mixed' },
];

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Edit Booking',
    href: '/booking',
  },
];

export default function Edit({booking, practices}: PageProps){
  const { data, setData, put, processing, errors } = useForm<FormData>({
    practice_id: booking.practice_id.toString(),
    pickup_date: booking.pickup_date,
    pickup_time: booking.pickup_time,
    waste_type: booking.waste_type,
    estimated_weight: booking.estimated_weight.toString(),
    special_instructions: booking.special_instructions || '',
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    put(`/bookings/${booking.id}`);
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Edit Booking" />
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              onClick={() => window.history.back()}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <h1 className="text-2xl font-semibold text-gray-900">
              Edit Booking #{booking.id}
            </h1>
          </div>

          {/*<div className="space-y-6">
            <form className="space-y-6">
              <div className="flex flex-col gap-4 md:flex-row">
                <div>
                  <Label htmlFor="surgery">Surgery</Label>
                  <Select>
                    <SelectTrigger className="w-[200px]">
                      <Hospital size={'icon'}/><SelectValue placeholder="From which Surgery" id="surgery"/>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Surgery</SelectLabel>
                          {practices.map((practice)=>(
                            <SelectItem key={practice.id} value={practice.id.toString()}>
                              <>
                                <div className="font-medium">{practice.name}</div>
                                <div className="text-sm text-gray-500">{practice.address}</div>
                              </>
                            </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="container">Container</Label>
                  <Select>
                    <SelectTrigger className="w-[200px]">
                      <Package size={'icon'}/><SelectValue placeholder="How many container" id="container"/>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Sharp Containers</SelectLabel>
                        <SelectItem value="1">1 Sharp Containers</SelectItem>
                        <SelectItem value="2">2 Sharp Containers</SelectItem>
                        <SelectItem value="3">3 Sharp Containers</SelectItem>
                        <SelectItem value="4">4 Sharp Containers</SelectItem>
                        <SelectItem value="5">5 Sharp Containers</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="boxes">Boxes</Label>
                  <Select>
                    <SelectTrigger className="w-[200px]">
                      <Boxes size={'icon'}/><SelectValue placeholder="How many boxes" id="boxes"/>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Boxes</SelectLabel>
                        <SelectItem value="1_medium">1 Medium box</SelectItem>
                        <SelectItem value="1_large">1 Large box</SelectItem>
                        <SelectItem value="2_medium">2 Medium boxes</SelectItem>
                        <SelectItem value="2_large">2 Large boxes</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid w-full gap-1.5 space-y-6 md:w-[630px]">
                <div>
                  <Label htmlFor="message-2">Your message</Label>
                  {/*<Textarea placeholder="Type your message here." id="message-2" />*/}
          {/*</div>
              </div>
              <Button type="submit">Submit</Button>
            </form>
          </div>*/}



          <Card>
            <CardHeader>
              <CardTitle>Booking Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="practice_id">Practice *</Label>
                    <Select
                      value={data.practice_id}
                      onValueChange={(value) => setData('practice_id', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a practice" />
                      </SelectTrigger>
                      <SelectContent>
                        {practices.map((practice) => (
                          <SelectItem key={practice.id} value={practice.id.toString()}>
                            <div>
                              <div className="font-medium">{practice.name}</div>
                              <div className="text-sm text-gray-500">{practice.address}</div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.practice_id && (
                      <p className="text-sm text-red-600">{errors.practice_id}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="waste_type">Waste Type *</Label>
                    <Select
                      value={data.waste_type}
                      onValueChange={(value) => setData('waste_type', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select waste type" />
                      </SelectTrigger>
                      <SelectContent>
                        {wasteTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.waste_type && (
                      <p className="text-sm text-red-600">{errors.waste_type}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pickup_date">Pickup Date *</Label>
                    <Input
                      id="pickup_date"
                      type="date"
                      value={data.pickup_date}
                      onChange={(e) => setData('pickup_date', e.target.value)}
                      min={new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                    />
                    {errors.pickup_date && (
                      <p className="text-sm text-red-600">{errors.pickup_date}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pickup_time">Pickup Time *</Label>
                    <Input
                      id="pickup_time"
                      type="time"
                      value={data.pickup_time}
                      onChange={(e) => setData('pickup_time', e.target.value)}
                    />
                    {errors.pickup_time && (
                      <p className="text-sm text-red-600">{errors.pickup_time}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="estimated_weight">Estimated Weight (kg) *</Label>
                    <Input
                      id="estimated_weight"
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={data.estimated_weight}
                      onChange={(e) => setData('estimated_weight', e.target.value)}
                      placeholder="Enter weight in kg"
                    />
                    {errors.estimated_weight && (
                      <p className="text-sm text-red-600">{errors.estimated_weight}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="special_instructions">Special Instructions</Label>
                  <Textarea
                    id="special_instructions"
                    value={data.special_instructions}
                    onChange={(e) => setData('special_instructions', e.target.value)}
                    placeholder="Any special handling requirements or instructions..."
                    rows={4}
                  />
                  {errors.special_instructions && (
                    <p className="text-sm text-red-600">{errors.special_instructions}</p>
                  )}
                </div>

                <div className="flex gap-4">
                  <Button type="submit" disabled={processing}>
                    {processing ? 'Updating...' : 'Update Booking'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => window.history.back()}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>


        </div>
    </AppLayout>
  )
}
