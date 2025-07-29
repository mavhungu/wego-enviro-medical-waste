import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem, Practice } from '@/types';
import { Head, router } from '@inertiajs/react';
import { 
  AlertCircle, 
  ArrowLeft, 
  Calendar, 
  CheckCircle, 
  Clock, 
  Edit, 
  Loader, 
  MapPin, 
  Package, 
  Trash2, 
  XCircle 
} from 'lucide-react';

interface Booking {
  id: number;
  practice: Practice;
  pickup_date: string;
  pickup_time: string;
  waste_type: string;
  estimated_weight: number;
  status: string;
  special_instructions?: string;
  created_at: string;
  updated_at: string;
}

interface PageProps {
  booking: Booking;
}

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
  in_progress: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800',
  completed: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800',
  cancelled: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
}

const statusConfig = {
  pending: {
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800',
    icon: Clock,
    variant: 'secondary' as const,
  },
  confirmed: {
    color: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
    icon: CheckCircle,
    variant: 'default' as const,
  },
  in_progress: {
    color: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800',
    icon: Loader,
    variant: 'secondary' as const,
  },
  completed: {
    color: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800',
    icon: CheckCircle,
    variant: 'default' as const,
  },
  cancelled: {
    color: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
    icon: XCircle,
    variant: 'destructive' as const,
  },
};

const wasteTypeConfig = {
  infectious: {
    label: 'Infectious Waste',
    color: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
  },
  pathological: {
    label: 'Pathological Waste',
    color: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800',
  },
  sharps: {
    label: 'Sharps',
    color: 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800',
  },
  pharmaceutical: {
    label: 'Pharmaceutical Waste',
    color: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
  },
  mixed: {
    label: 'Mixed Waste',
    color: 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800/50 dark:text-gray-300 dark:border-gray-700',
  },
};

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
  },
  {
    title: 'Bookings',
    href: '/bookings',
  },
];

export default function Show({ booking }: PageProps) {
  const handleDelete = () => {
    const confirmed = confirm('Are you sure you want to cancel this booking? This action cannot be undone.');
    if (confirmed) {
      router.delete(`/bookings/${booking.id}`);
    }
  };

  const canEdit = ['pending', 'confirmed'].includes(booking.status);
  const canCancel = ['pending', 'confirmed'].includes(booking.status);
  const StatusIcon = statusConfig[booking.status as keyof typeof statusConfig]?.icon || AlertCircle;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  const getStatusDisplay = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ');
  };

  const getCurrentStatusConfig = () => {
    return statusConfig[booking.status as keyof typeof statusConfig] || statusConfig.pending;
  };

  const getCurrentWasteTypeConfig = () => {
    return wasteTypeConfig[booking.waste_type as keyof typeof wasteTypeConfig] || wasteTypeConfig.mixed;
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Booking #${booking.id}`} />

      <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
        <div className="mb-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Button 
              variant="ghost" 
              onClick={() => router.get('/bookings')} 
              className="flex w-fit items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Bookings
            </Button>

            <div className="flex flex-col gap-3 sm:ml-auto sm:flex-row sm:items-center">
              <h1 className="text-2xl font-bold sm:text-3xl">
                Booking #{booking.id}
              </h1>
              <Badge
                variant={getCurrentStatusConfig().variant}
                className={statusColors[booking.status as keyof typeof statusColors]}
              >
                <StatusIcon className="h-3 w-3" />
                {getStatusDisplay(booking.status)}
              </Badge>
            </div>
          </div>

          <Separator />
        </div>

        {/* Main Information Cards */}
        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Practice Information */}
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5 text-blue-600" />
                Practice Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="mb-1 text-sm font-medium text-muted-foreground">
                  Practice Name
                </p>
                <p className="text-base font-semibold">
                  {booking.practice.name}
                </p>
              </div>
              <div>
                <p className="mb-1 text-sm font-medium text-muted-foreground">
                  Address
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {booking.practice.address}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Pickup Details */}
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="h-5 w-5 text-green-600" />
                Pickup Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="mb-1 text-sm font-medium text-muted-foreground">
                  Pickup Date
                </p>
                <p className="text-base font-semibold">
                  {formatDate(booking.pickup_date)}
                </p>
              </div>
              <div>
                <p className="mb-1 text-sm font-medium text-muted-foreground">
                  Pickup Time
                </p>
                <p className="text-base font-semibold">
                  {booking.pickup_time}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Waste Information */}
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Package className="h-5 w-5 text-purple-600" />
                Waste Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">
                  Waste Type
                </p>
                <Badge 
                  variant={getCurrentWasteTypeConfig().variant}
                  className="font-medium"
                >
                  {getCurrentWasteTypeConfig().label}
                </Badge>
              </div>
              <div>
                <p className="mb-1 text-sm font-medium text-muted-foreground">
                  Estimated Weight
                </p>
                <p className="text-lg font-bold">
                  {booking.estimated_weight} kg
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Booking Timeline */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-blue-600" />
              Booking Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="text-center md:text-left">
                <p className="mb-1 text-sm font-medium text-muted-foreground">
                  Created
                </p>
                <p className="text-sm">
                  {formatDateTime(booking.created_at)}
                </p>
              </div>
              <div className="text-center md:text-left">
                <p className="mb-1 text-sm font-medium text-muted-foreground">
                  Last Updated
                </p>
                <p className="text-sm">
                  {formatDateTime(booking.updated_at)}
                </p>
              </div>
              <div className="text-center md:text-left">
                <p className="mb-1 text-sm font-medium text-muted-foreground">
                  Current Status
                </p>
                <Badge
                  variant={getCurrentStatusConfig().variant}
                  className={statusColors[booking.status as keyof typeof statusColors]}
                >
                  <StatusIcon className="h-3 w-3" />
                  {getStatusDisplay(booking.status)}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Special Instructions */}
        {booking.special_instructions && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <AlertCircle className="h-5 w-5 text-amber-600" />
                Special Instructions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="whitespace-pre-wrap text-sm leading-relaxed">
                  {booking.special_instructions}
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              {canEdit && (
                <Button
                  onClick={() => router.get(`/bookings/${booking.id}/edit`)}
                  className="flex items-center gap-2"
                  size="lg"
                >
                  <Edit className="h-4 w-4" />
                  Edit Booking
                </Button>
              )}
              {canCancel && (
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  className="flex items-center gap-2"
                  size="lg"
                >
                  <Trash2 className="h-4 w-4" />
                  Cancel Booking
                </Button>
              )}
              {!canEdit && !canCancel && (
                <div className="italic text-sm text-muted-foreground">
                  This booking cannot be modified in its current state.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}