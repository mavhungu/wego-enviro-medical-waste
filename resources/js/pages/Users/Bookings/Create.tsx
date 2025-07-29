import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem, Practice } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Hospital, Package, Calendar, Clock, Weight, AlertCircle, CheckCircle2, Boxes, Plus } from 'lucide-react';
import { FormEvent } from 'react';

interface PageProps {
  practices: Practice[];
}

interface FormData {
  practice_id: string;
  pickup_date: string;
  pickup_time: string;
  waste_type: string;
  estimated_weight: string;
  special_instructions: string;
  containers: string;
  boxes: string;
}

const wasteTypes = [
  { value: 'infectious', label: 'Infectious Waste', icon: '🦠' },
  { value: 'pathological', label: 'Pathological Waste', icon: '🧬' },
  { value: 'sharps', label: 'Sharps', icon: '💉' },
  { value: 'pharmaceutical', label: 'Pharmaceutical', icon: '💊' },
  { value: 'mixed', label: 'Mixed Waste', icon: '📦' },
];

const containerOptions = [
  { value: 'none', label: 'No Container' },
  { value: '1', label: '1 Sharp Container' },
  { value: '2', label: '2 Sharp Containers' },
  { value: '3', label: '3 Sharp Containers' },
  { value: '4', label: '4 Sharp Containers' },
  { value: '5', label: '5 Sharp Containers' },
];

const boxOptions = [
  { value: 'none', label: 'No Box' },
  { value: '1_medium', label: '1 Medium Box' },
  { value: '1_large', label: '1 Large Box' },
  { value: '2_medium', label: '2 Medium Boxes' },
  { value: '2_large', label: '2 Large Boxes' },
  { value: '3_medium', label: '3 Medium Boxes' },
  { value: '3_large', label: '3 Large Boxes' },
];

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Bookings',
    href: '/bookings',
  },
  {
    title: 'Create Booking',
    href: '/bookings/create',
  },

];

export default function Create({ practices }: PageProps) {
  const { data, setData, post, processing, errors } = useForm<FormData>({
    practice_id: '',
    pickup_date: '',
    pickup_time: '',
    waste_type: '',
    estimated_weight: '',
    special_instructions: '',
    containers: '',
    boxes: '',
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    post('/bookings');
  };

  const minDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Create Booking" />
      <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="order-2 sm:order-1">
            <Button variant="ghost" onClick={() => window.history.back()} className="flex items-center gap-2 w-full sm:w-auto">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </div>
          <div className="order-1 sm:order-2">
            <h1 className="text-2xl font-bold tracking-tight">Create New Booking</h1>
            <p className="text-muted-foreground">Schedule a medical waste collection</p>
          </div>
        </div>

        <Separator />

        {practices.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
                <Plus className="w-8 h-8 text-muted-foreground" />
              </div>
              <CardTitle className="mb-2">No practices found</CardTitle>
              <p className="text-muted-foreground mb-4">
                You need to add a practice before scheduling a medical waste collection
              </p>
              <Button onClick={() => router.get('/practices/create')}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Practice
              </Button>
            </CardContent>
          </Card>
        ): (
          <>          
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Fields marked with <span className="text-destructive">*</span> are required. 
                Pickup date must be at least 24 hours in advance.
              </AlertDescription>
            </Alert>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      Booking Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="practice_id">
                          Practice <span className="text-destructive">*</span>
                        </Label>
                        <Select value={data.practice_id} onValueChange={(value) => setData('practice_id', value)}>
                          <SelectTrigger className="w-full">
                            <div className="flex items-center gap-2">
                              <Hospital className="h-4 w-4 text-muted-foreground" />
                              <SelectValue placeholder="Select a practice" />
                            </div>
                          </SelectTrigger>
                          <SelectContent>
                            {practices.map((practice) => (
                              <SelectItem key={practice.id} value={practice.id.toString()}>
                                <div className="flex flex-col">
                                  <div className="font-medium">{practice.name}</div>
                                  <div className="text-sm text-muted-foreground">{practice.address}</div>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors.practice_id && (
                          <p className="text-sm text-destructive flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.practice_id}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="waste_type">
                            Waste Type <span className="text-destructive">*</span>
                          </Label>
                          <Select value={data.waste_type} onValueChange={(value) => setData('waste_type', value)}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select waste type" />
                            </SelectTrigger>
                            <SelectContent>
                              {wasteTypes.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  <div className="flex items-center gap-2">
                                    <span>{type.icon}</span>
                                    {type.label}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {errors.waste_type && (
                            <p className="text-sm text-destructive flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              {errors.waste_type}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="estimated_weight">
                            Estimated Weight (kg) <span className="text-destructive">*</span>
                          </Label>
                          <div className="relative">
                            <Weight className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              id="estimated_weight"
                              type="number"
                              step="0.1"
                              min="0.1"
                              value={data.estimated_weight}
                              onChange={(e) => setData('estimated_weight', e.target.value)}
                              placeholder="Enter weight in kg"
                              className="pl-10"
                            />
                          </div>
                          {errors.estimated_weight && (
                            <p className="text-sm text-destructive flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              {errors.estimated_weight}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="pickup_date">
                            Pickup Date <span className="text-destructive">*</span>
                          </Label>
                          <div className="relative">
                            <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              id="pickup_date"
                              type="date"
                              value={data.pickup_date}
                              onChange={(e) => setData('pickup_date', e.target.value)}
                              min={minDate}
                              className="pl-10"
                            />
                          </div>
                          {errors.pickup_date && (
                            <p className="text-sm text-destructive flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              {errors.pickup_date}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="pickup_time">
                            Pickup Time <span className="text-destructive">*</span>
                          </Label>
                          <div className="relative">
                            <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              id="pickup_time"
                              type="time"
                              value={data.pickup_time}
                              onChange={(e) => setData('pickup_time', e.target.value)}
                              className="pl-10"
                            />
                          </div>
                          {errors.pickup_time && (
                            <p className="text-sm text-destructive flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              {errors.pickup_time}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="containers">Sharp Containers</Label>
                          <Select value={data.containers} onValueChange={(value) => setData('containers', value)}>
                            <SelectTrigger>
                              <div className="flex items-center gap-2">
                                <Package className="h-4 w-4 text-muted-foreground" />
                                <SelectValue placeholder="Select containers" />
                              </div>
                            </SelectTrigger>
                            <SelectContent>
                              {containerOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="boxes">Boxes</Label>
                          <Select value={data.boxes} onValueChange={(value) => setData('boxes', value)}>
                            <SelectTrigger>
                              <div className="flex items-center gap-2">
                                <Boxes className="h-4 w-4 text-muted-foreground" />
                                <SelectValue placeholder="Select boxes" />
                              </div>
                            </SelectTrigger>
                            <SelectContent>
                              {boxOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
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
                          className="resize-none"
                        />
                        {errors.special_instructions && (
                          <p className="text-sm text-destructive flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.special_instructions}
                          </p>
                        )}
                      </div>

                      <Separator />

                      <div className="flex gap-4">
                        <Button type="submit" disabled={processing} className="flex items-center gap-2">
                          {processing ? (
                            <>
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                              Creating...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              Create Booking
                            </>
                          )}
                        </Button>
                        <Button type="button" variant="outline" onClick={() => window.history.back()}>
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Booking Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Selected Practice</p>
                      <p className="text-sm text-muted-foreground">
                        {data.practice_id ? (
                        <div className="space-y-1">
                          <p className="text-sm font-medium">
                            {practices.find(p => p.id.toString() === data.practice_id)?.name || 'Unknown Practice'}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {practices.find(p => p.id.toString() === data.practice_id)?.address || 'Address not available'}
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">No practice selected</p>
                      )}
                      </p>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Waste Type</p>
                      <p className="text-sm text-muted-foreground">
                        {data.waste_type ? 
                          wasteTypes.find(w => w.value === data.waste_type)?.label || 'Unknown type' : 
                          'No waste type selected'
                        }
                      </p>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Pickup Details</p>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">
                          Date: {data.pickup_date ? new Date(data.pickup_date).toLocaleDateString() : 'Not selected'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Time: {data.pickup_time || 'Not selected'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Weight: {data.estimated_weight ? `${data.estimated_weight} kg` : 'Not specified'}
                        </p>
                      </div>
                    </div>

                    {(data.containers || data.boxes) && (
                      <>
                        <Separator />
                        <div className="space-y-2">
                          <p className="text-sm font-medium">Items</p>
                          <div className="space-y-1">
                            {data.containers && (
                              <Badge variant="secondary" className="mr-2">
                                {containerOptions.find(c => c.value === data.containers)?.label}
                              </Badge>
                            )}
                            {data.boxes && (
                              <Badge variant="secondary">
                                {boxOptions.find(b => b.value === data.boxes)?.label}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Guidelines</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>• Pickup must be scheduled at least 24 hours in advance</p>
                      <p>• Ensure all containers are properly sealed</p>
                      <p>• Weight estimation helps with scheduling</p>
                      <p>• Special instructions are communicated to the collection team</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )
        }
      </div>
    </AppLayout>
  );
}