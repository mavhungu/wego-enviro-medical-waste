import { Link, usePage } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { NavGroup } from '@/types';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem, useSidebar
} from '@/components/ui/sidebar';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

export function NavMain({ items = [] }: { items: NavGroup[] }) {
  const page = usePage();
  const { state } = useSidebar();
  const [openGroups, setOpenGroups] = useState<string[]>([]);

  const toggleGroup = (groupTitle: string) => {
    setOpenGroups(prev =>
      prev.includes(groupTitle)
        ? prev.filter(title => title !== groupTitle)
        : [...prev, groupTitle]
    );
  };

  // Helper function to check if a route is active
  const isRouteActive = (href: string): boolean => {
    if (href === page.url) return true;
    if (page.url.startsWith(href) && href !== '/') return true;
    return false;
  };

  // Check if any item in a group is active
  const isGroupActive = (group: NavGroup): boolean => {
    return group.items.some(item => isRouteActive(item.href));
  };

  // When sidebar is collapsed, show only icons for the first item of each group
  if (state === 'collapsed') {
    return (
      <SidebarGroup className="px-2 py-0">
        <SidebarMenu>
          {items.map((group) => {
            // Show the first item of each group as a representative icon
            const representativeItem = group.items[0];
            if (!representativeItem) return null;

            return (
              <SidebarMenuItem key={group.title}>
                <SidebarMenuButton
                  asChild
                  isActive={isGroupActive(group)}
                  tooltip={{ children: group.title }}
                >
                  <Link href={representativeItem.href} prefetch>
                    {representativeItem.icon && (
                      <representativeItem.icon className="h-4 w-4" />
                    )}
                    <span className="sr-only">{group.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroup>
    );
  }

  // When sidebar is expanded, show full navigation with groups
  return (
    <SidebarGroup className="px-2 py-0">
      <SidebarMenu>
        {items.map((group) => (
          <Collapsible
            key={group.title}
            asChild
            open={openGroups.includes(group.title)}
            onOpenChange={() => toggleGroup(group.title)}
          >
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton
                  tooltip={{ children: group.title }}
                  className="w-full justify-between"
                >
                  <span className="font-medium">{group.title}</span>
                  <ChevronRight
                    className={`h-4 w-4 transition-transform ${
                      openGroups.includes(group.title) ? 'rotate-90' : ''
                    }`}
                  />
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {group.items.map((item) => (
                    <SidebarMenuSubItem key={item.href}>
                      <SidebarMenuSubButton
                        asChild
                        isActive={isRouteActive(item.href)}
                      >
                        <Link href={item.href} prefetch>
                          {item.icon && <item.icon className="h-4 w-4" />}
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}

