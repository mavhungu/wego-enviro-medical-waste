import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AppSidebarLayout from "@/layouts/app/app-sidebar-layout";
import { BreadcrumbItem } from "@/types";
import { Head, router } from "@inertiajs/react";
import { Download, Search, Calendar } from "lucide-react";
import { useState, useEffect } from "react";

interface AuditLog {
  id: number;
  action: string;
  table_name: string;
  record_id?: string;
  user_email?: string;
  old_values?: string;
  new_values?: string;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

interface PaginatedLogs {
  data: AuditLog[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  links: Array<{
    url: string | null;
    label: string;
    active: boolean;
  }>;
}

interface Props {
  logs: PaginatedLogs;
  actions: string[];
  tables: string[];
  filters: {
    search?: string;
    action?: string;
    table_name?: string;
    date_from?: string;
    date_to?: string;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Audit Logs',
    href: '/admin/auditLogs',
  },
];

export default function Index({ logs, actions, tables, filters: initialFilters }: Props) {
  const [filters, setFilters] = useState({
    search: initialFilters.search || '',
    action: initialFilters.action || '',
    table_name: initialFilters.table_name || '',
    date_from: initialFilters.date_from || '',
    date_to: initialFilters.date_to || ''
  });

  const [isSearching, setIsSearching] = useState(false);

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (JSON.stringify(filters) !== JSON.stringify(initialFilters)) {
        setIsSearching(true);
        router.get('/admin/auditLogs', filters, {
          preserveState: true,
          preserveScroll: true,
          onFinish: () => setIsSearching(false),
        });
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [filters]);

  const handleExportLogs = () => {
    // Make request to Laravel export endpoint
    const exportParams = new URLSearchParams(filters);
    const exportUrl = `/admin/auditLogs/export?${exportParams}`;
    window.location.href = exportUrl;
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      action: '',
      table_name: '',
      date_from: '',
      date_to: ''
    });
  };

  const getActionBadgeStyles = (action: string) => {
    const actionUpper = action.toUpperCase();
    switch (actionUpper) {
      case 'CREATE':
      case 'CREATED':
        return 'border-green-200 text-green-700 bg-green-50';
      case 'UPDATE':
      case 'UPDATED':
        return 'border-blue-200 text-blue-700 bg-blue-50';
      case 'DELETE':
      case 'DELETED':
        return 'border-red-200 text-red-700 bg-red-50';
      case 'LOGIN':
        return 'border-purple-200 text-purple-700 bg-purple-50';
      case 'LOGOUT':
        return 'border-orange-200 text-orange-700 bg-orange-50';
      default:
        return 'border-gray-200 text-gray-700 bg-gray-50';
    }
  };

  const formatJsonPreview = (jsonString?: string) => {
    if (!jsonString) return 'N/A';
    try {
      const obj = JSON.parse(jsonString);
      const keys = Object.keys(obj);
      if (keys.length > 2) {
        return `${keys.slice(0, 2).join(', ')}... (+${keys.length - 2} more)`;
      }
      return keys.join(', ');
    } catch {
      return 'Invalid JSON';
    }
  };

  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="Audit Logs - Track system events and user actions" />
      
      <div className="flex h-full flex-1 flex-col gap-4 p-4">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Audit Logs</CardTitle>
                <p className="text-sm text-gray-600">
                  Track all system activities and changes ({logs.total.toLocaleString()} total logs)
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={clearFilters} variant="outline" size="sm">
                  Clear Filters
                </Button>
                <Button onClick={handleExportLogs} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            {/* Filters Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6 p-4 rounded-lg">
              <div className="lg:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search actions, tables, users..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Select
                value={filters.action || "all"}
                onValueChange={(value) => setFilters(prev => ({ ...prev, action: value === "all" ? "" : value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  {actions.map((action) => (
                    <SelectItem key={action} value={action}>
                      {action.charAt(0).toUpperCase() + action.slice(1).toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={filters.table_name || "all"}
                onValueChange={(value) => setFilters(prev => ({ ...prev, table_name: value === "all" ? "" : value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Tables" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tables</SelectItem>
                  {tables.map((table) => (
                    <SelectItem key={table} value={table}>
                      {table}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    type="date"
                    placeholder="From date"
                    value={filters.date_from}
                    onChange={(e) => setFilters(prev => ({ ...prev, date_from: e.target.value }))}
                    className="pl-10"
                  />
                </div>
                <Input
                  type="date"
                  placeholder="To date"
                  value={filters.date_to}
                  onChange={(e) => setFilters(prev => ({ ...prev, date_to: e.target.value }))}
                  className="flex-1"
                />
              </div>
            </div>

            {/* Loading State */}
            {isSearching && (
              <div className="flex justify-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              </div>
            )}

            {/* Results Table */}
            <div className="border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium">Action</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Table</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Record ID</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">User</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Changes</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">IP Address</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {logs.data.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                          No audit logs found matching your criteria.
                        </td>
                      </tr>
                    ) : (
                      logs.data.map((log) => (
                        <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3">
                            <Badge variant="outline" className={getActionBadgeStyles(log.action)}>
                              {log.action.toUpperCase()}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm font-medium">{log.table_name}</td>
                          <td className="px-4 py-3 text-sm font-mono text-gray-600">
                            {log.record_id || 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="max-w-32 truncate" title={log.user_email || 'System'}>
                              {log.user_email || 'System'}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-500">
                            <div className="max-w-40">
                              {log.old_values && (
                                <div className="mb-1">
                                  <span className="text-red-600">Old:</span> {formatJsonPreview(log.old_values)}
                                </div>
                              )}
                              {log.new_values && (
                                <div>
                                  <span className="text-green-600">New:</span> {formatJsonPreview(log.new_values)}
                                </div>
                              )}
                              {!log.old_values && !log.new_values && 'No changes recorded'}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm font-mono text-gray-600">
                            {log.ip_address || 'Unknown'}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {new Date(log.created_at).toLocaleDateString()} <br />
                            <span className="text-xs text-gray-400">
                              {new Date(log.created_at).toLocaleTimeString()}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {logs.last_page > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-gray-700">
                  Showing {((logs.current_page - 1) * logs.per_page) + 1} to {Math.min(logs.current_page * logs.per_page, logs.total)} of {logs.total} results
                </div>
                <div className="flex gap-1">
                  {logs.links.map((link, index) => (
                    <Button
                      key={index}
                      variant={link.active ? "default" : "outline"}
                      size="sm"
                      disabled={!link.url}
                      onClick={() => link.url && router.get(link.url)}
                      className="px-3 py-1"
                    >
                      <span dangerouslySetInnerHTML={{ __html: link.label }} />
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppSidebarLayout>
  );
}