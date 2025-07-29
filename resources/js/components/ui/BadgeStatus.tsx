import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Trash2, CheckCircle, Clock, Package, PackageCheck } from "lucide-react";


type BookingStatus = 'pending' | 'confirmed' | 'collected' | 'completed' | 'cancelled';

interface BookingStatusBadgeProps {
  status: BookingStatus;
  className?: string;
}

const getStatusIcon = (status: BookingStatus) => {
  switch (status) {
    case 'pending':
      return Clock;
    case 'confirmed':
      return CheckCircle;
    case 'collected':
      return Package;
    case 'completed':
      return PackageCheck;
    case 'cancelled':
      return Trash2;
    default:
      return Clock;
  }
};

const getStatusBadgeVariant = (status: BookingStatus) => {
  switch (status) {
    case 'pending':
      return 'secondary' as const;
    case 'confirmed':
      return 'default' as const;
    case 'collected':
      return 'outline' as const;
    case 'completed':
      return 'default' as const;
    case 'cancelled':
      return 'destructive' as const;
    default:
      return 'secondary' as const;
  }
};

const getStatusBadgeClassName = (status: BookingStatus) => {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100/80 dark:bg-yellow-900 dark:text-yellow-200 border-yellow-200 dark:border-yellow-800';
    case 'confirmed':
      return 'bg-green-100 text-green-800 hover:bg-green-100/80 dark:bg-green-900 dark:text-green-200 border-green-200 dark:border-green-800';
    case 'collected':
      return 'bg-blue-100 text-blue-800 hover:bg-blue-100/80 dark:bg-blue-900 dark:text-blue-200 border-blue-200 dark:border-blue-800';
    case 'completed':
      return 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100/80 dark:bg-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800 hover:bg-red-100/80 dark:bg-red-900 dark:text-red-200 border-red-200 dark:border-red-800';
    default:
      return 'bg-gray-100 text-gray-800 hover:bg-gray-100/80 dark:bg-gray-900 dark:text-gray-200 border-gray-200 dark:border-gray-800';
  }
};


export const BookingStatusBadge: React.FC<BookingStatusBadgeProps> = ({ status, className }) => {
  const StatusIcon = getStatusIcon(status);
  
  return (
    <Badge variant={getStatusBadgeVariant(status)} className={className}>
      <StatusIcon className="w-6 h-6 mr-1" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
};

export const BookingStatusBadgeCustom: React.FC<BookingStatusBadgeProps> = ({ status, className }) => {
  const StatusIcon = getStatusIcon(status);
  
  return (
    <Badge className={`${getStatusBadgeClassName(status)} ${className || ''}`}>
      <StatusIcon className="w-6 h-6 mr-1" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
};


export { getStatusIcon, getStatusBadgeVariant, getStatusBadgeClassName };