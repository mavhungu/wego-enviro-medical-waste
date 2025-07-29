import React, { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, Loader, AlertCircle } from 'lucide-react';
import { Booking, User, Practice } from '@/types';

interface BookingFormProps {
  booking?: Booking;
  users: User[];
  practices: Practice[];
  wasteTypes: string[];
  statuses?: string[];
  isEdit?: boolean;
}

interface BookingFormData {
  user_id: string;
  practice_id: string;
  pickup_date: string;
  pickup_time: string;
  waste_type: string;
  estimated_weight: string;
  container_quantity: string;
  special_instructions: string;
  status: string;
  notes: string;
}

const BookingForm: React.FC<BookingFormProps> = ({
  booking,
  users,
  practices,
  wasteTypes,
  statuses = ['pending'],
  isEdit = false
}) => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userPractices, setUserPractices] = useState<Practice[]>([]);

  const { data, setData, post, put, processing, errors, reset } = useForm<BookingFormData>({
    user_id: booking?.user_id.toString() || '',
    practice_id: booking?.practice_id.toString() || '',
    pickup_date: booking?.pickup_date || '',
    pickup_time: booking?.pickup_time || '',
    waste_type: booking?.waste_type || '',
    estimated_weight: booking?.estimated_weight?.toString() || '',
    container_quantity: booking?.container_quantity?.toString() || '1',
    special_instructions: booking?.special_instructions || '',
    status: booking?.status || 'pending',
    notes: booking?.notes || ''
  });

  useEffect(() => {
    if (data.user_id) {
      const user = users.find(u => u.id.toString() === data.user_id);
      setSelectedUser(user || null);
      
      // Filter practices for selected user
      const filteredPractices = practices.filter(p => p.user_id.toString() === data.user_id);
      setUserPractices(filteredPractices);
      
      // Reset practice selection if current practice doesn't belong to selected user
      if (data.practice_id && !filteredPractices.some(p => p.id.toString() === data.practice_id)) {
        setData('practice_id', '');
      }
    } else {
      setSelectedUser(null);
      setUserPractices([]);
    }
  }, [data.user_id, users, practices]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isEdit && booking) {
      put(route('admin.bookings.update', booking.id));
    } else {
      post(route('admin.bookings.store'));
    }
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const formatWasteType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  const formatStatus = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <>
      <Head title={isEdit ? 'Edit Booking' : 'Create Booking'} />
      
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <Link
              href={route('admin.bookings.index')}
              className="text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEdit ? 'Edit Booking' : 'Create New Booking'}
            </h1>
          </div>
          
          {isEdit && booking && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 text-blue-800">
                <AlertCircle className="w-5 h-5" />
                <span className="font-medium">Booking Reference: {booking.booking_reference}</span>
              </div>
              {booking.tracking_number && (
                <div className="text-sm text-blue-600 mt-1">
                  Tracking Number: {booking.tracking_number}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow">
          <div className="p-6 space-y-6">
            {/* User Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  User *
                </label>
                <select
                  value={data.user_id}
                  onChange={(e) => setData('user_id', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.user_id ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  <option value="">Select User</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
                {errors.user_id && (
                  <p className="mt-1 text-sm text-red-600">{errors.user_id}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Practice *
                </label>
                <select
                  value={data.practice_id}
                  onChange={(e) => setData('practice_id', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.practice_id ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                  disabled={!data.user_id}
                >
                  <option value="">Select Practice</option>
                  {userPractices.map(practice => (
                    <option key={practice.id} value={practice.id}>
                      {practice.name} ({practice.type})
                    </option>
                  ))}
                </select>
                {errors.practice_id && (
                  <p className="mt-1 text-sm text-red-600">{errors.practice_id}</p>
                )}
                {data.user_id && userPractices.length === 0 && (
                  <p className="mt-1 text-sm text-yellow-600">
                    No practices found for selected user
                  </p>
                )}
              </div>
            </div>

            {/* Pickup Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pickup Date *
                </label>
                <input
                  type="date"
                  value={data.pickup_date}
                  onChange={(e) => setData('pickup_date', e.target.value)}
                  min={isEdit ? undefined : getMinDate()}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.pickup_date ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.pickup_date && (
                  <p className="mt-1 text-sm text-red-600">{errors.pickup_date}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pickup Time *
                </label>
                <input
                  type="time"
                  value={data.pickup_time}
                  onChange={(e) => setData('pickup_time', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.pickup_time ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.pickup_time && (
                  <p className="mt-1 text-sm text-red-600">{errors.pickup_time}</p>
                )}
              </div>
            </div>

            {/* Waste Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Waste Type *
                </label>
                <select
                  value={data.waste_type}
                  onChange={(e) => setData('waste_type', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.waste_type ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  <option value="">Select Waste Type</option>
                  {wasteTypes.map(type => (
                    <option key={type} value={type}>
                      {formatWasteType(type)}
                    </option>
                  ))}
                </select>
                {errors.waste_type && (
                  <p className="mt-1 text-sm text-red-600">{errors.waste_type}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estimated Weight (kg) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="999999.99"
                  value={data.estimated_weight}
                  onChange={(e) => setData('estimated_weight', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.estimated_weight ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.estimated_weight && (
                  <p className="mt-1 text-sm text-red-600">{errors.estimated_weight}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Container Quantity *
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={data.container_quantity}
                  onChange={(e) => setData('container_quantity', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.container_quantity ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.container_quantity && (
                  <p className="mt-1 text-sm text-red-600">{errors.container_quantity}</p>
                )}
              </div>
            </div>

            {/* Status (only for edit) */}
            {isEdit && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status *
                </label>
                <select
                  value={data.status}
                  onChange={(e) => setData('status', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.status ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>
                {errors.status && (
                  <p className="mt-1 text-sm text-red-600">{errors.status}</p>
                )}
              </div>
            )}

            {/* Instructions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Special Instructions
              </label>
              <textarea
                value={data.special_instructions}
                onChange={(e) => setData('special_instructions', e.target.value)}
                rows={3}
                maxLength={1000}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.special_instructions ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Any special handling instructions..."
              />
              {errors.special_instructions && (
                <p className="mt-1 text-sm text-red-600">{errors.special_instructions}</p>
              )}
            </div>

            {/* Notes (only for edit) */}
            {isEdit && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Notes
                </label>
                <textarea
                  value={data.notes}
                  onChange={(e) => setData('notes', e.target.value)}
                  rows={3}
                  maxLength={1000}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.notes ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Internal notes..."
                />
                {errors.notes && (
                  <p className="mt-1 text-sm text-red-600">{errors.notes}</p>
                )}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="px-6 py-4 bg-gray-50 border-t rounded-b-lg">
            <div className="flex items-center justify-between">
              <Link
                href={route('admin.bookings.index')}
                className="text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </Link>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => reset()}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 transition-colors"
                >
                  {processing ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      {isEdit ? 'Update Booking' : 'Create Booking'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

export default BookingForm;