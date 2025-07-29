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
import { Head, useForm, router } from "@inertiajs/react"; // Added router import
import { useState, useEffect, FormEventHandler, useCallback } from "react";
import { Loader2, RotateCcw, Save, AlertCircle, CheckCircle2, Info, Shield } from "lucide-react";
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

interface TimezoneOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface Props {
  settings: SystemSettings;
  timezoneOptions?: TimezoneOption[];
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

// Fallback timezone options
const defaultTimezoneOptions: TimezoneOption[] = [
  { value: 'Africa/Johannesburg', label: 'Africa/Johannesburg (South Africa Standard Time)' },
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'Africa/Cairo', label: 'Africa/Cairo (Egypt Standard Time)' },
  { value: 'Africa/Lagos', label: 'Africa/Lagos (West Africa Time)' },
  { value: 'Europe/London', label: 'Europe/London (GMT/BST)' },
  { value: 'America/New_York', label: 'America/New_York (Eastern Time)' },
];

export default function Index({ settings: initialSettings, timezoneOptions = [], flash }: Props) {
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Use fallback timezone options if not provided or empty
  const safeTimezoneOptions = timezoneOptions.length > 0 ? timezoneOptions : defaultTimezoneOptions;

  const { data, setData, put, post, processing, errors, isDirty, clearErrors, reset } = useForm<SystemSettings>({
    app_name: initialSettings?.app_name || 'Wego Enviro Solutions',
    app_description: initialSettings?.app_description || 'Professional waste management and booking system',
    admin_email: initialSettings?.admin_email || 'info@wegoenviro.com',
    booking_auto_confirm: initialSettings?.booking_auto_confirm || false,
    booking_lead_time_hours: initialSettings?.booking_lead_time_hours || 24,
    max_booking_weight: initialSettings?.max_booking_weight || 1000,
    max_container_quantity: initialSettings?.max_container_quantity || 10,
    notification_email: initialSettings?.notification_email ?? true,
    notification_sms: initialSettings?.notification_sms || false,
    maintenance_mode: initialSettings?.maintenance_mode || false,
    timezone: initialSettings?.timezone || 'Africa/Johannesburg',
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
    if (initialSettings) {
      setData({
        app_name: initialSettings.app_name || 'Wego Enviro Solutions',
        app_description: initialSettings.app_description || 'Professional waste management and booking system',
        admin_email: initialSettings.admin_email || 'info@wegoenviro.com',
        booking_auto_confirm: initialSettings.booking_auto_confirm || false,
        booking_lead_time_hours: initialSettings.booking_lead_time_hours || 24,
        max_booking_weight: initialSettings.max_booking_weight || 1000,
        max_container_quantity: initialSettings.max_container_quantity || 10,
        notification_email: initialSettings.notification_email ?? true,
        notification_sms: initialSettings.notification_sms || false,
        maintenance_mode: initialSettings.maintenance_mode || false,
        timezone: initialSettings.timezone || 'Africa/Johannesburg',
      });
      setHasUnsavedChanges(false);
    }
  }, [initialSettings, setData]);

  // Track unsaved changes
  useEffect(() => {
    setHasUnsavedChanges(isDirty);
  }, [isDirty]);

  // Warn user about unsaved changes when leaving page
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Validation helpers
  const validateAppName = useCallback((value: string): string | null => {
    if (!value || value.trim().length === 0) {
      return 'Application name is required';
    }
    if (value.trim().length < 1) {
      return 'Application name must be at least 1 character';
    }
    if (value.length > 255) {
      return 'Application name must not exceed 255 characters';
    }
    return null;
  }, []);

  const validateEmail = useCallback((value: string): string | null => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!value || value.trim().length === 0) {
      return 'Admin email is required';
    }
    if (!emailRegex.test(value)) {
      return 'Please enter a valid email address';
    }
    return null;
  }, []);

  const validateDescription = useCallback((value: string): string | null => {
    if (!value || value.trim().length === 0) {
      return 'Application description is required';
    }
    if (value.trim().length < 10) {
      return 'Description must be at least 10 characters';
    }
    if (value.length > 1000) {
      return 'Description must not exceed 1000 characters';
    }
    return null;
  }, []);

  const handleSettingsUpdate: FormEventHandler = useCallback((e) => {
    e.preventDefault();
    
    // Client-side validation
    const appNameError = validateAppName(data.app_name);
    const emailError = validateEmail(data.admin_email);
    const descriptionError = validateDescription(data.app_description);

    if (appNameError || emailError || descriptionError) {
      if (appNameError) toast.error(appNameError);
      if (emailError) toast.error(emailError);
      if (descriptionError) toast.error(descriptionError);
      return;
    }

    // Additional validation
    if (data.booking_lead_time_hours < 1 || data.booking_lead_time_hours > 168) {
      toast.error('Booking lead time must be between 1 and 168 hours');
      return;
    }

    if (data.max_booking_weight < 1) {
      toast.error('Maximum booking weight must be at least 1 kg');
      return;
    }

    if (data.max_container_quantity < 1 || data.max_container_quantity > 100) {
      toast.error('Maximum container quantity must be between 1 and 100');
      return;
    }

    console.log('Submitting data:', data);
    setIsLoading(true);
    
    put('/admin/system/settings', {
      onSuccess: () => {
        toast.success('Settings updated successfully!',{theme: "colored",});
        setAlert({ type: 'success', message: 'Settings updated successfully!' });
        setHasUnsavedChanges(false);
        setIsLoading(false);

        setTimeout(() => {
          router.visit('/admin/system/ronewa');
        }, 6000);
        
        // OPTION 1: Redirect to another page to fetch fresh data
        //router.visit('/admin/system/ronewa');
        
        // OPTION 2: Reload current page to get fresh data
        //router.reload();
        
        // OPTION 3: Visit current URL to refresh data (alternative to reload)
        // router.visit(window.location.pathname, { preserveState: false });
      },
      onError: (errors) => {
        console.error('Validation errors:', errors);
        const firstError = Object.values(errors)[0] as string;
        toast.error(firstError || 'Failed to update settings. Please check the form.');
        setAlert({ type: 'error', message: firstError || 'Failed to update settings' });
        setIsLoading(false);
      },
      onFinish: () => {
        setIsLoading(false);
      }
    });
  }, [data, validateAppName, validateEmail, validateDescription, put]);

  // Reset to defaults with confirmation
  const handleResetToDefaults = useCallback(() => {
    if (!confirm('Are you sure you want to reset all settings to their default values? This action cannot be undone.')) {
      return;
    }

    setIsResetting(true);
    
    post('/admin/system/settings/reset', {
      onSuccess: () => {
        toast.success('Settings reset to defaults successfully!');
        setAlert({ type: 'success', message: 'Settings reset to defaults successfully!' });
        setIsResetting(false);
        setHasUnsavedChanges(false);
        
        // Refresh the page after reset to get fresh data
        setTimeout(() => {
          router.visit('/admin/system/ronewa');
        }, 6000);
      },
      onError: (errors) => {
        const firstError = Object.values(errors)[0] as string;
        toast.error(firstError || 'Failed to reset settings. Please try again.');
        setAlert({ type: 'error', message: firstError || 'Failed to reset settings' });
        setIsResetting(false);
      },
      onFinish: () => {
        setIsResetting(false);
      }
    });
  }, [post]);

  // Handle input changes with validation
  const handleInputChange = useCallback((field: keyof SystemSettings, value: any) => {
    console.log(`Updating ${field}:`, value);
    setData(field, value);
    
    // Clear specific field error when user starts typing
    if (errors[field]) {
      clearErrors(field);
    }
  }, [setData, errors, clearErrors]);

  // Get error message for field
  const getFieldError = useCallback((field: keyof SystemSettings): string | undefined => {
    return errors[field];
  }, [errors]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (hasUnsavedChanges && !processing && !isLoading) {
          const form = document.querySelector('form') as HTMLFormElement;
          if (form) {
            form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [hasUnsavedChanges, processing, isLoading]);

  // Show loading state if settings are not available
  if (!initialSettings) {
    return (
      <AppSidebarLayout breadcrumbs={breadcrumbs}>
        <Head title="System Settings - Loading..." />
        <div className="flex h-full flex-1 flex-col gap-4 p-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin mr-3" />
                <span className="text-lg">Loading system settings...</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </AppSidebarLayout>
    );
  }

  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="System Settings - Manage system-wide configuration" />
      <ToastContainer 
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      
      <div className="flex h-full flex-1 flex-col gap-4 p-4">
        {/* Alert Messages */}
        {alert && (
          <Alert className={`mb-4 ${
            alert.type === 'success' 
              ? 'border-green-200 bg-green-50' 
              : alert.type === 'error'
              ? 'border-red-200 bg-red-50'
              : 'border-blue-200 bg-blue-50'
          }`}>
            {alert.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            ) : alert.type === 'error' ? (
              <AlertCircle className="h-4 w-4 text-red-600" />
            ) : (
              <Info className="h-4 w-4 text-blue-600" />
            )}
            <AlertDescription className={
              alert.type === 'success' 
                ? 'text-green-700' 
                : alert.type === 'error'
                ? 'text-red-700'
                : 'text-blue-700'
            }>
              {alert.message}
            </AlertDescription>
          </Alert>
        )}

        {/* Unsaved changes warning */}
        {hasUnsavedChanges && (
          <Alert className="mb-4 border-yellow-200 bg-yellow-50">
            <AlertCircle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-700">
              You have unsaved changes. Don't forget to save your settings! (Ctrl+S)
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  System Settings
                </CardTitle>
                <p className="text-sm text-gray-600 mt-1">
                  Configure your application settings and system behavior
                </p>
              </div>
              <div className="flex space-x-2">
                <Button 
                  variant="outline" 
                  onClick={handleResetToDefaults}
                  disabled={isResetting || processing || isLoading}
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
              {/* Basic Settings */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium border-b pb-2">Basic Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="app_name" className="text-sm font-medium">
                      Application Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="app_name"
                      value={data.app_name}
                      onChange={(e) => handleInputChange('app_name', e.target.value)}
                      className={getFieldError('app_name') ? 'border-red-500 focus:border-red-500' : ''}
                      placeholder="Enter application name"
                      maxLength={255}
                    />
                    {getFieldError('app_name') && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {getFieldError('app_name')}
                      </p>
                    )}
                    <p className="text-xs text-gray-500">
                      {data.app_name.length}/255 characters
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="admin_email" className="text-sm font-medium">
                      Admin Email <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="admin_email"
                      type="email"
                      value={data.admin_email}
                      onChange={(e) => handleInputChange('admin_email', e.target.value)}
                      className={getFieldError('admin_email') ? 'border-red-500 focus:border-red-500' : ''}
                      placeholder="admin@example.com"
                    />
                    {getFieldError('admin_email') && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {getFieldError('admin_email')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="app_description" className="text-sm font-medium">
                    Application Description <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="app_description"
                    value={data.app_description}
                    onChange={(e) => handleInputChange('app_description', e.target.value)}
                    rows={3}
                    className={getFieldError('app_description') ? 'border-red-500 focus:border-red-500' : ''}
                    placeholder="Describe your application..."
                    maxLength={1000}
                  />
                  {getFieldError('app_description') && (
                    <p className="text-sm text-red-500 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {getFieldError('app_description')}
                    </p>
                  )}
                  <p className="text-xs text-gray-500">
                    {data.app_description.length}/1000 characters
                  </p>
                </div>
              </div>

              {/* Booking Settings */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium border-b pb-2">Booking Configuration</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="booking_lead_time" className="text-sm font-medium">
                      Booking Lead Time (Hours) <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="booking_lead_time"
                      type="number"
                      min="1"
                      max="168"
                      value={data.booking_lead_time_hours}
                      onChange={(e) => handleInputChange('booking_lead_time_hours', parseInt(e.target.value) || 1)}
                      className={getFieldError('booking_lead_time_hours') ? 'border-red-500 focus:border-red-500' : ''}
                    />
                    {getFieldError('booking_lead_time_hours') && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {getFieldError('booking_lead_time_hours')}
                      </p>
                    )}
                    <p className="text-xs text-gray-500">1-168 hours (1 week max)</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="max_weight" className="text-sm font-medium">
                      Max Booking Weight (kg) <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="max_weight"
                      type="number"
                      min="1"
                      step="0.1"
                      value={data.max_booking_weight}
                      onChange={(e) => handleInputChange('max_booking_weight', parseFloat(e.target.value) || 1)}
                      className={getFieldError('max_booking_weight') ? 'border-red-500 focus:border-red-500' : ''}
                    />
                    {getFieldError('max_booking_weight') && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {getFieldError('max_booking_weight')}
                      </p>
                    )}
                    <p className="text-xs text-gray-500">Minimum 1 kg</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="max_containers" className="text-sm font-medium">
                      Max Container Quantity <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="max_containers"
                      type="number"
                      min="1"
                      max="100"
                      value={data.max_container_quantity}
                      onChange={(e) => handleInputChange('max_container_quantity', parseInt(e.target.value) || 1)}
                      className={getFieldError('max_container_quantity') ? 'border-red-500 focus:border-red-500' : ''}
                    />
                    {getFieldError('max_container_quantity') && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {getFieldError('max_container_quantity')}
                      </p>
                    )}
                    <p className="text-xs text-gray-500">1-100 containers</p>
                  </div>
                </div>
              </div>

              {/* System Settings */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium border-b pb-2">System Configuration</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="timezone" className="text-sm font-medium">
                    System Timezone <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={data.timezone}
                    onValueChange={(value) => handleInputChange('timezone', value)}
                  >
                    <SelectTrigger className={getFieldError('timezone') ? 'border-red-500 focus:border-red-500' : ''}>
                      <SelectValue placeholder="Select timezone..." />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {safeTimezoneOptions.map((tz) => (
                        <SelectItem 
                          key={tz.value} 
                          value={tz.value}
                          disabled={tz.disabled}
                        >
                          {tz.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {getFieldError('timezone') && (
                    <p className="text-sm text-red-500 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {getFieldError('timezone')}
                    </p>
                  )}
                  <p className="text-xs text-gray-500">
                    All timestamps will be displayed in this timezone
                  </p>
                </div>
              </div>

              {/* System Options */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium border-b pb-2">System Options</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg transition-colors hover:bg-gray-50">
                    <div className="flex-1">
                      <Label htmlFor="auto_confirm" className="text-sm font-medium cursor-pointer">
                        Auto-confirm Bookings
                      </Label>
                      <p className="text-sm text-gray-600 mt-1">
                        Automatically confirm new bookings without manual approval
                      </p>
                    </div>
                    <Switch
                      id="auto_confirm"
                      checked={data.booking_auto_confirm}
                      onCheckedChange={(checked) => handleInputChange('booking_auto_confirm', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg transition-colors hover:bg-gray-50">
                    <div className="flex-1">
                      <Label htmlFor="email_notifications" className="text-sm font-medium cursor-pointer">
                        Email Notifications
                      </Label>
                      <p className="text-sm text-gray-600 mt-1">
                        Send email notifications for bookings and updates
                      </p>
                    </div>
                    <Switch
                      id="email_notifications"
                      checked={data.notification_email}
                      onCheckedChange={(checked) => handleInputChange('notification_email', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg transition-colors hover:bg-gray-50">
                    <div className="flex-1">
                      <Label htmlFor="sms_notifications" className="text-sm font-medium cursor-pointer">
                        SMS Notifications
                      </Label>
                      <p className="text-sm text-gray-600 mt-1">
                        Send SMS notifications (requires SMS service setup)
                      </p>
                    </div>
                    <Switch
                      id="sms_notifications"
                      checked={data.notification_sms}
                      onCheckedChange={(checked) => handleInputChange('notification_sms', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg border-orange-200 bg-orange-50 transition-colors hover:bg-orange-100">
                    <div className="flex-1">
                      <Label htmlFor="maintenance_mode" className="text-sm font-medium text-orange-800 cursor-pointer flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        Maintenance Mode
                      </Label>
                      <p className="text-sm text-orange-600 mt-1">
                        Put the application in maintenance mode (users will see maintenance page)
                      </p>
                    </div>
                    <Switch
                      id="maintenance_mode"
                      checked={data.maintenance_mode}
                      onCheckedChange={(checked) => handleInputChange('maintenance_mode', checked)}
                    />
                  </div>
                </div>
              </div>

              {/* Submit Section */}
              <div className="pt-6 border-t">
                <div className="flex items-center justify-between">
                  <div className="text-sm">
                    {hasUnsavedChanges ? (
                      <span className="text-amber-600 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        You have unsaved changes
                      </span>
                    ) : (
                      <span className="text-green-600 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        All changes saved
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">Ctrl+S to save</span>
                    <Button 
                      type="submit"
                      disabled={!hasUnsavedChanges || processing || isLoading}
                      className="flex items-center space-x-2 min-w-[140px]"
                    >
                      {processing || isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      <span>
                        {processing || isLoading ? 'Saving...' : 'Save Settings'}
                      </span>
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppSidebarLayout>
  );
}