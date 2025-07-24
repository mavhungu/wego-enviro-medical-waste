import React from 'react';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { MessageCircle, Mail, Phone, Clock, Users, Shield, FileText } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';

interface SupportOption {
  title: string;
  description: string;
  availability: string;
  action: string;
  icon: string;
}

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

interface SupportProps {
  supportOptions: SupportOption[];
  faqItems: FAQItem[];
}

const iconMap = {
  'message-circle': MessageCircle,
  mail: Mail,
  phone: Phone,
};

const categoryIcons = {
  Booking: Clock,
  Safety: Shield,
  Documentation: FileText,
};

export default function Support({ supportOptions, faqItems }: SupportProps) {
  const breadcrumbs: BreadcrumbItem[] = [
    { 
      title: 'Dashboard', 
      href: '/dashboard' 
    },
    { title: 'Resources', 
      href: '/bookings/history' 
    },
    {
      title: 'Support', 
      href: '/resources/support' 
    },
  ];

  const handleSupportAction = (action: string) => {
    if (action === 'start-chat') {
      // Implement chat functionality
      console.log('Starting chat...');
    } else if (action.startsWith('mailto:')) {
      window.location.href = action;
    } else if (action.startsWith('tel:')) {
      window.location.href = action;
    }
  };

  const groupedFAQ = faqItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, FAQItem[]>);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Support" />
      <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Support Center</h1>
          <p className="text-muted-foreground">
            Get help with your waste management needs. Our support team is here to assist you.
          </p>
        </div>

        {/* Support Options */}
        <div className="grid gap-4 md:grid-cols-3">
          {supportOptions.map((option, index) => {
            const IconComponent = iconMap[option.icon as keyof typeof iconMap];
            
            return (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    {IconComponent && <IconComponent className="h-5 w-5 text-primary" />}
                    <CardTitle className="text-lg">{option.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <CardDescription className="text-sm">
                    {option.description}
                  </CardDescription>
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="text-xs">
                      {option.availability}
                    </Badge>
                    <Button 
                      size="sm"
                      onClick={() => handleSupportAction(option.action)}
                    >
                      Contact
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* FAQ Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Frequently Asked Questions
            </CardTitle>
            <CardDescription>
              Find answers to common questions about our waste management services.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {Object.entries(groupedFAQ).map(([category, items]) => {
                const CategoryIcon = categoryIcons[category as keyof typeof categoryIcons];
                
                return (
                  <div key={category} className="space-y-3">
                    <div className="flex items-center gap-2">
                      {CategoryIcon && <CategoryIcon className="h-4 w-4 text-primary" />}
                      <h3 className="font-semibold text-sm text-primary">{category}</h3>
                    </div>
                    
                    <Accordion type="single" collapsible className="w-full">
                      {items.map((item, index) => (
                        <AccordionItem key={index} value={`${category}-${index}`}>
                          <AccordionTrigger className="text-left">
                            {item.question}
                          </AccordionTrigger>
                          <AccordionContent className="text-muted-foreground">
                            {item.answer}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Additional Help */}
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-3">
              <h3 className="font-semibold">Still need help?</h3>
              <p className="text-sm text-muted-foreground">
                Can't find what you're looking for? Our support team is ready to help you with any questions.
              </p>
              <Button onClick={() => handleSupportAction('start-chat')}>
                <MessageCircle className="mr-2 h-4 w-4" />
                Start Live Chat
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}