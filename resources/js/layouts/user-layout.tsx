import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { NavGroup, BreadcrumbItem } from '@/types';
import { usePage } from '@inertiajs/react';
import {
  LayoutDashboard,
  Building2,
  Calendar,
  BookOpen,
  Settings,
  User,
  Plus,
  Clock,
  CheckCircle,
  FileText,
  MessageSquare,
  Bell
} from 'lucide-react';
import { type PropsWithChildren } from 'react';

// User navigation configuration
const userNavGroups: NavGroup[] = [
  {
    title: "Overview",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        isActive: route().current('dashboard')
      }
    ]
  },
  {
    title: "My Business",
    items: [
      {
        title: "My Practices",
        href: "/practices",
        icon: Building2,
        isActive: route().current('practices.*')
      },
      {
        title: "Add Practice",
        href: "/practices/create",
        icon: Plus,
        isActive: route().current('practices.create')
      }
    ]
  },
  {
    title: "Bookings",
    items: [
      {
        title: "All Bookings",
        href: "/bookings",
        icon: Calendar,
        isActive: route().current('bookings.*')
      },
      {
        title: "New Booking",
        href: "/bookings/create",
        icon: Plus,
        isActive: route().current('bookings.create')
      },
      {
        title: "Pending",
        href: "/bookings/pending",
        icon: Clock,
        isActive: route().current('bookings.pending')
      },
      {
        title: "Confirmed",
        href: "/bookings/confirmed",
        icon: CheckCircle,
        isActive: route().current('bookings.confirmed')
      }
    ]
  },
  {
    title: "Resources",
    items: [
      {
        title: "Booking History",
        href: "/bookings/history",
        icon: FileText,
        isActive: route().current('bookings.history')
      },
      {
        title: "Documentation",
        href: "/documentation",
        icon: BookOpen,
        isActive: route().current('documentation')
      },
      {
        title: "Support",
        href: "/support",
        icon: MessageSquare,
        isActive: route().current('support.*')
      }
    ]
  },
  {
    title: "Account",
    items: [
      {
        title: "Profile",
        href: "/profile",
        icon: User,
        isActive: route().current('profile.*')
      },
      {
        title: "Settings",
        href: "/settings",
        icon: Settings,
        isActive: route().current('settings.*')
      },
      {
        title: "Notifications",
        href: "/notifications",
        icon: Bell,
        isActive: route().current('notifications')
      }
    ]
  }
];

export default function UserLayout({
                                     children,
                                     breadcrumbs = []
                                   }: PropsWithChildren<{ breadcrumbs?: BreadcrumbItem[] }>) {
  const { auth } = usePage().props as any;

  // Ensure only regular users can access user layout
  if (!auth.user.role || auth.user.role !== 'user') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
          <p className="text-gray-600 mt-2">Please log in as a user to access this area.</p>
        </div>
      </div>
    );
  }

  return (
    <AppShell variant="sidebar">
      <AppSidebar navGroups={userNavGroups} />
      <AppContent variant="sidebar">
        <AppSidebarHeader breadcrumbs={breadcrumbs} />
        {children}
      </AppContent>
    </AppShell>
  );
}
