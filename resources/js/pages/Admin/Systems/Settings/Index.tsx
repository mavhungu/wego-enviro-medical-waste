import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import AppSidebarLayout from "@/layouts/app/app-sidebar-layout";
import { BreadcrumbItem } from "@/types";
import { Head, router, useForm } from "@inertiajs/react";
import { useState, useEffect, FormEventHandler } from "react";
import { Loader2, RotateCcw, Save, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast, ToastContainer } from 'react-toastify';

interface SystemSettings {
  app_name: string;
  app_description: string;
  admin_email: string;
  booking_auto_confirm: boolean;
  booking_lead_time_hours: number;
  max_booking_weight: number;
  max_container_quantity: number;
  notification_email: boolean;
  notification_sms: boolean;
  maintenance_mode: boolean;
  timezone: string;
}

interface Props {
  settings: SystemSettings;
  flash?: {
    success?: string;
    error?: string;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'System Settings',
    href: '/admin/settings',
  },
];

const timezoneOptions = [
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'Africa/Johannesburg', label: 'Africa/Johannesburg (South Africa Standard Time)' },
  { value: 'America/New_York', label: 'America/New_York (Eastern Time)' },
  { value: 'Europe/London', label: 'Europe/London (GMT/BST)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (Japan Standard Time)' },
];

export default function Index({ settings: initialSettings, flash }: Props) {
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  const { data, setData, put, post, processing, errors, isDirty, reset } = useForm<SystemSettings>({
    app_name: initialSettings.app_name,
    app_description: initialSettings.app_description,
    admin_email: initialSettings.admin_email,
    booking_auto_confirm: initialSettings.booking_auto_confirm,
    booking_lead_time_hours: initialSettings.booking_lead_time_hours,
    max_booking_weight: initialSettings.max_booking_weight,
    max_container_quantity: initialSettings.max_container_quantity,
    notification_email: initialSettings.notification_email,
    notification_sms: initialSettings.notification_sms,
    maintenance_mode: initialSettings.maintenance_mode,
    timezone: initialSettings.timezone,
  });

  // Handle flash messages
  useEffect(() => {
    if (flash?.success) {
      setAlert({ type: 'success', message: flash.success });
      toast.success(flash.success);
    } else if (flash?.error) {
      setAlert({ type: 'error', message: flash.error });
      toast.error(flash.error);
    }
  }, [flash]);

  // Auto-hide alerts
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  // Update form data when settings change (after successful save)
  useEffect(() => {
    setData({
      app_name: initialSettings.app_name,
      app_description: initialSettings.app_description,
      admin_email: initialSettings.admin_email,
      booking_auto_confirm: initialSettings.booking_auto_confirm,
      booking_lead_time_hours: initialSettings.booking_lead_time_hours,
      max_booking_weight: initialSettings.max_booking_weight,
      max_container_quantity: initialSettings.max_container_quantity,
      notification_email: initialSettings.notification_email,
      notification_sms: initialSettings.notification_sms,
      maintenance_mode: initialSettings.maintenance_mode,
      timezone: initialSettings.timezone,
    });
  }, [initialSettings]);

  const handleSettingsUpdate: FormEventHandler = (e) => {
    e.preventDefault();
    
    // Ensure app_name is not empty
    if (!data.app_name || data.app_name.trim() === '') {
      toast.error('Application name is required');
      return;
    }

    console.log('Submitting data:', data);
    
    put('/admin/system/settings', {
      onSuccess: () => {
        toast.success('Settings updated successfully!');
        // The form will automatically reset isDirty after successful submission
        setTimeout(() => {
          router.visit('/admin/system/settings');
          //router.reload();
        }, 5000);
      },
      onError: (errors) => {
        console.error('Validation errors:', errors);
        toast.error('Failed to update settings. Please check the form.');
      },
    });
  };

  // Reset to defaults using Inertia router
  const handleResetToDefaults = () => {
    if (!confirm('Are you sure you want to reset all settings to their default values? This action cannot be undone.')) {
      return;
    }

    setIsResetting(true);
    
    post('/admin/system/settings/reset', {
      onSuccess: () => {
        toast.success('Settings reset to defaults successfully!');
        setIsResetting(false);
        setTimeout(() => {
          router.visit('/admin/system/settings');
          //router.reload();
        }, 5000);
      },
      onError: () => {
        //toast.error('Failed to reset settings. Please try again.');
        setIsResetting(false);
      }
    });
  };

  // Handle input changes
  const handleInputChange = (field: keyof SystemSettings, value: any) => {
    console.log(`Updating ${field}:`, value);
    setData(field, value);
  };

  // Get error message for field
  const getFieldError = (field: keyof SystemSettings): string | undefined => {
    return errors[field];
  };

  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="System Settings - Manage system-wide configuration" />
      <ToastContainer />
      <div className="flex h-full flex-1 flex-col gap-4 p-4">
        {/* Alert Messages */}
        {alert && (
          <Alert className={`mb-4 ${alert.type === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
            {alert.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600" />
            )}
            <AlertDescription className={alert.type === 'success' ? 'text-green-700' : 'text-red-700'}>
              {alert.message}
            </AlertDescription>
          </Alert>
        )}

        {/* Alert Messages */}
        {alert && (
          <Alert className={`mb-4 ${alert.type === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
            {alert.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600" />
            )}
            <AlertDescription className={alert.type === 'success' ? 'text-green-700' : 'text-red-700'}>
              {alert.message}
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>System Settings</CardTitle>
                <p className="text-sm text-gray-600">Configure your application settings</p>
              </div>
              <div className="flex space-x-2">
                <Button 
                  variant="outline" 
                  onClick={handleResetToDefaults}
                  disabled={isResetting || processing}
                  className="flex items-center space-x-2"
                >
                  {isResetting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RotateCcw className="h-4 w-4" />
                  )}
                  <span>Reset to Defaults</span>
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSettingsUpdate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="app_name">Application Name</Label>
                  <Input
                    id="app_name"
                    value={data.app_name}
                    onChange={(e) => handleInputChange('app_name', e.target.value)}
                    className={getFieldError('app_name') ? 'border-red-500' : ''}
                    placeholder="Enter application name"
                  />
                  {getFieldError('app_name') && (
                    <p className="text-sm text-red-500">{getFieldError('app_name')}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="admin_email">Admin Email</Label>
                  <Input
                    id="admin_email"
                    type="email"
                    value={data.admin_email}
                    onChange={(e) => handleInputChange('admin_email', e.target.value)}
                    className={getFieldError('admin_email') ? 'border-red-500' : ''}
                  />
                  {getFieldError('admin_email') && (
                    <p className="text-sm text-red-500">{getFieldError('admin_email')}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="booking_lead_time">Booking Lead Time (Hours)</Label>
                  <Input
                    id="booking_lead_time"
                    type="number"
                    min="1"
                    max="168"
                    value={data.booking_lead_time_hours}
                    onChange={(e) => handleInputChange('booking_lead_time_hours', parseInt(e.target.value) || 1)}
                    className={getFieldError('booking_lead_time_hours') ? 'border-red-500' : ''}
                  />
                  {getFieldError('booking_lead_time_hours') && (
                    <p className="text-sm text-red-500">{getFieldError('booking_lead_time_hours')}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="max_weight">Max Booking Weight (kg)</Label>
                  <Input
                    id="max_weight"
                    type="number"
                    min="1"
                    value={data.max_booking_weight}
                    onChange={(e) => handleInputChange('max_booking_weight', parseFloat(e.target.value) || 1)}
                    className={getFieldError('max_booking_weight') ? 'border-red-500' : ''}
                  />
                  {getFieldError('max_booking_weight') && (
                    <p className="text-sm text-red-500">{getFieldError('max_booking_weight')}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="max_containers">Max Container Quantity</Label>
                  <Input
                    id="max_containers"
                    type="number"
                    min="1"
                    max="100"
                    value={data.max_container_quantity}
                    onChange={(e) => handleInputChange('max_container_quantity', parseInt(e.target.value) || 1)}
                    className={getFieldError('max_container_quantity') ? 'border-red-500' : ''}
                  />
                  {getFieldError('max_container_quantity') && (
                    <p className="text-sm text-red-500">{getFieldError('max_container_quantity')}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select
                    value={data.timezone}
                    onValueChange={(value) => handleInputChange('timezone', value)}
                  >
                    <SelectTrigger className={getFieldError('timezone') ? 'border-red-500' : ''}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timezoneOptions.map((tz) => (
                        <SelectItem key={tz.value} value={tz.value}>
                          {tz.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {getFieldError('timezone') && (
                    <p className="text-sm text-red-500">{getFieldError('timezone')}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="app_description">Application Description</Label>
                <Textarea
                  id="app_description"
                  value={data.app_description}
                  onChange={(e) => handleInputChange('app_description', e.target.value)}
                  rows={3}
                  className={getFieldError('app_description') ? 'border-red-500' : ''}
                />
                {getFieldError('app_description') && (
                  <p className="text-sm text-red-500">{getFieldError('app_description')}</p>
                )}
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">System Options</h3>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label htmlFor="auto_confirm">Auto-confirm Bookings</Label>
                    <p className="text-sm text-gray-600">Automatically confirm new bookings without manual approval</p>
                  </div>
                  <Switch
                    id="auto_confirm"
                    checked={data.booking_auto_confirm}
                    onCheckedChange={(checked) => handleInputChange('booking_auto_confirm', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label htmlFor="email_notifications">Email Notifications</Label>
                    <p className="text-sm text-gray-600">Send email notifications for bookings and updates</p>
                  </div>
                  <Switch
                    id="email_notifications"
                    checked={data.notification_email}
                    onCheckedChange={(checked) => handleInputChange('notification_email', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label htmlFor="sms_notifications">SMS Notifications</Label>
                    <p className="text-sm text-gray-600">Send SMS notifications (requires SMS service setup)</p>
                  </div>
                  <Switch
                    id="sms_notifications"
                    checked={data.notification_sms}
                    onCheckedChange={(checked) => handleInputChange('notification_sms', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg border-orange-200 bg-orange-50">
                  <div>
                    <Label htmlFor="maintenance_mode" className="text-orange-800">Maintenance Mode</Label>
                    <p className="text-sm text-orange-600">Put the application in maintenance mode (users will see maintenance page)</p>
                  </div>
                  <Switch
                    id="maintenance_mode"
                    checked={data.maintenance_mode}
                    onCheckedChange={(checked) => handleInputChange('maintenance_mode', checked)}
                  />
                </div>
              </div>

              <div className="pt-6 border-t">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    {isDirty ? 'You have unsaved changes' : 'All changes saved'}
                  </div>
                  <Button 
                    type="submit"
                    disabled={!isDirty || processing}
                    className="flex items-center space-x-2"
                  >
                    {processing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    <span>{processing ? 'Saving...' : 'Save Settings'}</span>
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppSidebarLayout>
  );
}