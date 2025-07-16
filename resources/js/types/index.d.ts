import { LucideIcon } from 'lucide-react';
import type { Config } from 'ziggy-js';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    ziggy: Config & { location: string };
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    phone: string;
    address: string;
    role: 'admin' | 'user';
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

export interface Practice {
  id: number;
  user_id: number;
  name: string;
  registration_number: string;
  address: string;
  phone: string;
  email: string;
  type: 'hospital' | 'clinic' | 'laboratory' | 'pharmacy' | 'other';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: number;
  user_id: number;
  practice_id: number;
  booking_reference: string;
  tracking_number: string;
  pickup_date: string;
  pickup_time: string;
  waste_type: 'infectious' | 'pathological' | 'sharps' | 'pharmaceutical' | 'mixed';
  estimated_weight: number;
  special_instructions?: string;
  status: 'pending' | 'confirmed' | 'collected' | 'completed' | 'cancelled';
  notes?: string;
  container_quantity: number;
  confirmed_at?: string;
  collected_at?: string;
  created_at: string;
  updated_at: string;
  user?: User;
  practice?: Practice;
}
