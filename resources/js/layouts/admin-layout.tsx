import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { NavGroup, BreadcrumbItem } from '@/types';
import { usePage } from '@inertiajs/react';
import {
  LayoutDashboard,
  Users,
  Building2,
  Calendar,
  BarChart3,
  Settings,
  Shield,
  HelpCircle,
  UserCog,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Activity,
  Bell
} from 'lucide-react';
import { type PropsWithChildren } from 'react';

// Admin navigation configuration
const adminNavGroups: NavGroup[] = [
  {
    title: "Overview",
    items: [
      {
        title: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
        isActive: route().current('admin.dashboard')
      }
    ]
  },
  {
    title: "Management",
    items: [
      {
        title: "Users",
        href: "/admin/users",
        icon: Users,
        isActive: route().current('admin.users.*')
      },
      {
        title: "Practices",
        href: "/admin/practices",
        icon: Building2,
        isActive: route().current('admin.practices.*')
      },
      {
        title: "Bookings",
        href: "/admin/bookings",
        icon: Calendar,
        isActive: route().current('admin.bookings.*')
      }
    ]
  },
  {
    title: "Quick Actions",
    items: [
      {
        title: "Pending Bookings",
        href: "/admin/bookings/pending",
        icon: Clock,
        isActive: route().current('admin.bookings.pending')
      },
      {
        title: "Confirmed Bookings",
        href: "/admin/bookings/confirmed",
        icon: CheckCircle,
        isActive: route().current('admin.bookings.confirmed')
      },
      {
        title: "Cancelled Bookings",
        href: "/admin/bookings/cancelled",
        icon: XCircle,
        isActive: route().current('admin.bookings.cancelled')
      }
    ]
  },
  {
    title: "Analytics",
    items: [
      {
        title: "Reports",
        href: "/admin/reports",
        icon: BarChart3,
        isActive: route().current('admin.reports.*')
      },
      {
        title: "Analytics",
        href: "/admin/analytics",
        icon: Activity,
        isActive: route().current('admin.analytics.*')
      }
    ]
  },
  {
    title: "System",
    items: [
      {
        title: "Settings",
        href: "/admin/settings",
        icon: Settings,
        isActive: route().current('admin.settings.*')
      },
      {
        title: "Audit Logs",
        href: "/admin/audit",
        icon: Shield,
        isActive: route().current('admin.audit.*')
      },
      {
        title: "Support",
        href: "/admin/support",
        icon: HelpCircle,
        isActive: route().current('admin.support.*')
      }
    ]
  }
];

export default function AdminLayout({
                                      children,
                                      breadcrumbs = []
                                    }: PropsWithChildren<{ breadcrumbs?: BreadcrumbItem[] }>) {
  const { auth } = usePage().props as any;

  // Ensure only admins can access admin layout
  if (!auth.user.role || auth.user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
          <p className="text-gray-600 mt-2">You don't have permission to access this area.</p>
        </div>
      </div>
    );
  }

  return (
    <AppShell variant="sidebar">
      <AppSidebar navGroups={adminNavGroups} />
      <AppContent variant="sidebar">
        <AppSidebarHeader breadcrumbs={breadcrumbs} />
        {children}
      </AppContent>
    </AppShell>
  );
}
