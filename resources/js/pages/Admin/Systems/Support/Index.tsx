import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import AppSidebarLayout from "@/layouts/app/app-sidebar-layout";
import { BreadcrumbItem } from "@/types";
import { Head } from "@inertiajs/react";
import { Activity, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { useState } from "react";


interface SupportTicket {
  id: number;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: 'bug' | 'feature' | 'support' | 'maintenance';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  created_by: number;
  created_at: string;
}

interface HealthCheck {
  status: 'healthy' | 'warning' | 'error';
  message: string;
  [key: string]: any;
}

interface SystemHealth {
  overall_status: 'healthy' | 'warning';
  checks: {
    database: HealthCheck;
    cache: HealthCheck;
    storage: HealthCheck;
    queue: HealthCheck;
    mail: HealthCheck;
  };
  last_checked: string;
}

const breadcrumbs : BreadcrumbItem[] = [
  {
    title: 'Support',
    href: '/admin/Support',
  },
]

export default function Index() {
  const [isCreateTicketOpen, setIsCreateTicketOpen] = useState(false);
  const [supportTickets] = useState<SupportTicket[]>([
    {
      id: 1,
      title: 'Database performance issues',
      description: 'Queries are running slowly during peak hours',
      priority: 'high',
      category: 'bug',
      status: 'open',
      created_by: 1,
      created_at: '2025-01-15T08:00:00Z'
    },
    {
      id: 2,
      title: 'Add bulk booking feature',
      description: 'Need ability to create multiple bookings at once',
      priority: 'medium',
      category: 'feature',
      status: 'in_progress',
      created_by: 2,
      created_at: '2025-01-14T14:30:00Z'
    }
  ]);

  const [systemHealth] = useState<SystemHealth>({
    overall_status: 'healthy',
    checks: {
      database: { status: 'healthy', message: 'Database connection successful', response_time: '12.5ms' },
      cache: { status: 'healthy', message: 'Cache is working', driver: 'redis' },
      storage: { status: 'healthy', message: 'Storage is working', disk_usage: '45%' },
      queue: { status: 'warning', message: 'Failed jobs: 3, Pending jobs: 15', failed_jobs: 3, pending_jobs: 15 },
      mail: { status: 'healthy', message: 'Mail configuration loaded', driver: 'smtp', from_address: 'noreply@example.com' }
    },
    last_checked: new Date().toISOString()
  });

  const [newTicket, setNewTicket] = useState({
    title: '',
    description: '',
    priority: 'medium' as const,
    category: 'support' as const
  });

    const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'urgent':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleCreateTicket = () => {
    if (!newTicket.title || !newTicket.description) {
      alert('Please fill in all required fields');
      return;
    }
    
    console.log('Creating ticket:', newTicket);
    setNewTicket({ title: '', description: '', priority: 'medium', category: 'support' });
    setIsCreateTicketOpen(false);
    alert('Support ticket created successfully!');
  };
  
  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="Support Management" />
        <div className="flex h-full flex-1 flex-col gap-4 p-4">
          <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Support Tickets</h2>
                <p className="text-gray-600">Manage support requests and system issues</p>
              </div>
              
              <Dialog open={isCreateTicketOpen} onOpenChange={setIsCreateTicketOpen}>
                <DialogTrigger asChild>
                  <Button>Create Ticket</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Support Ticket</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="ticket_title">Title</Label>
                      <Input
                        id="ticket_title"
                        value={newTicket.title}
                        onChange={(e) => setNewTicket(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Brief description of the issue"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="ticket_description">Description</Label>
                      <Textarea
                        id="ticket_description"
                        value={newTicket.description}
                        onChange={(e) => setNewTicket(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Detailed description of the issue"
                        rows={4}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Priority</Label>
                        <Select
                          value={newTicket.priority}
                          onValueChange={(value: any) => setNewTicket(prev => ({ ...prev, priority: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="urgent">Urgent</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label>Category</Label>
                        <Select
                          value={newTicket.category}
                          onValueChange={(value: any) => setNewTicket(prev => ({ ...prev, category: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="bug">Bug</SelectItem>
                            <SelectItem value="feature">Feature Request</SelectItem>
                            <SelectItem value="support">Support</SelectItem>
                            <SelectItem value="maintenance">Maintenance</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div className="flex justify-end gap-2 pt-4">
                      <Button variant="outline" onClick={() => setIsCreateTicketOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateTicket}>
                        Create Ticket
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Support Tickets</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {supportTickets.map((ticket) => (
                      <div key={ticket.id} className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-medium text-sm">{ticket.title}</h3>
                          <div className="flex gap-2">
                            <Badge className={getPriorityColor(ticket.priority)}>
                              {ticket.priority}
                            </Badge>
                            <Badge className={getStatusColor(ticket.status)}>
                              {ticket.status}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{ticket.description}</p>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>Category: {ticket.category}</span>
                          <span>{new Date(ticket.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    System Health Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {Object.entries(systemHealth.checks).map(([service, check]) => (
                    <div key={service} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(check.status)}
                        <div>
                          <div className="font-medium capitalize">{service}</div>
                          <div className="text-sm text-gray-600">{check.message}</div>
                        </div>
                      </div>
                      {check.response_time && (
                        <div className="text-sm font-mono">{check.response_time}</div>
                      )}
                    </div>
                  ))}
                  
                  <Alert className="mt-4">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>System Status</AlertTitle>
                    <AlertDescription>
                      Overall system status: <strong className="capitalize">{systemHealth.overall_status}</strong>
                      <br />
                      Last health check: {new Date(systemHealth.last_checked).toLocaleString()}
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </div>
        </div>
    </AppSidebarLayout>
  )
}