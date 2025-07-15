import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { NavGroup } from '@/types';
import {
  LayoutDashboard,
  Users,
  Building2,
  Calendar,
  BarChart3,
  Settings,
  Shield,
  HelpCircle,
  BookOpen,
  User,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  MessageSquare,
  Bell,
  Activity
} from 'lucide-react';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const getMainNavItems = (userRole: string): NavGroup[] => {
  if (userRole === 'admin') {
    return [
      {
        title: "Overview",
        items: [
          {
            title: "Dashboard",
            href: "/dashboard",
            icon: LayoutDashboard
          }
        ]
      },
      {
        title: "Management",
        items: [
          {
            title: "Users",
            href: "/admin/users",
            icon: Users
          },
          {
            title: "Practices",
            href: "/admin/practices",
            icon: Building2
          },
          {
            title: "Bookings",
            href: "/admin/bookings",
            icon: Calendar
          }
        ]
      },
      {
        title: "Quick Actions",
        items: [
          {
            title: "Pending Bookings",
            href: "/admin/bookings/pending",
            icon: Clock
          },
          {
            title: "Confirmed Bookings",
            href: "/admin/bookings/confirmed",
            icon: CheckCircle
          },
          {
            title: "Cancelled Bookings",
            href: "/admin/bookings/cancelled",
            icon: XCircle
          }
        ]
      },
      {
        title: "Analytics",
        items: [
          {
            title: "Reports",
            href: "/admin/reports",
            icon: BarChart3
          },
          {
            title: "Analytics",
            href: "/admin/analytics",
            icon: Activity
          }
        ]
      },
      {
        title: "System",
        items: [
          {
            title: "Settings",
            href: "/admin/settings",
            icon: Settings
          },
          {
            title: "Audit Logs",
            href: "/admin/audit",
            icon: Shield
          },
          {
            title: "Support",
            href: "/admin/support",
            icon: HelpCircle
          }
        ]
      }
    ];
  }

  // User navigation
  return [
    {
      title: "Overview",
      items: [
        {
          title: "Dashboard",
          href: "/dashboard",
          icon: LayoutDashboard
        }
      ]
    },
    {
      title: "My Business",
      items: [
        {
          title: "My Practices",
          href: "/practices",
          icon: Building2
        },
        {
          title: "Add Practice",
          href: "/practices/create",
          icon: Plus
        }
      ]
    },
    {
      title: "Bookings",
      items: [
        {
          title: "All Bookings",
          href: "/bookings",
          icon: Calendar
        },
        {
          title: "New Booking",
          href: "/bookings/create",
          icon: Plus
        },
        {
          title: "Pending",
          href: "/bookings/pending",
          icon: Clock
        },
        {
          title: "Confirmed",
          href: "/bookings/confirmed",
          icon: CheckCircle
        }
      ]
    },
    {
      title: "Resources",
      items: [
        {
          title: "Booking History",
          href: "/bookings/history",
          icon: FileText
        },
        {
          title: "Documentation",
          href: "/documentation",
          icon: BookOpen
        },
        {
          title: "Support",
          href: "/support",
          icon: MessageSquare
        }
      ]
    },
    {
      title: "Account",
      items: [
        {
          title: "Profile",
          href: "/profile",
          icon: User
        },
        {
          title: "Settings",
          href: "/settings",
          icon: Settings
        },
        {
          title: "Notifications",
          href: "/notifications",
          icon: Bell
        }
      ]
    }
  ];
};
