import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookOpen, Search, Clock, ChevronRight, FileText, Shield, AlertTriangle } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';

interface Article {
  title: string;
  slug: string;
  description: string;
  updated_at: string;
}

interface DocumentationSection {
  title: string;
  description: string;
  articles: Article[];
}

interface DocumentationProps {
  documentationSections: DocumentationSection[];
}

const sectionIcons = {
  'Getting Started': BookOpen,
  'Waste Types & Guidelines': AlertTriangle,
  'Compliance & Regulations': Shield,
};

export default function Documentation({ documentationSections }: DocumentationProps) {
  const [searchQuery, setSearchQuery] = React.useState('');

  const breadcrumbs: BreadcrumbItem[] = [
    { 
      title: 'Dashboard', 
      href: '/dashboard' 
    },
    { 
      title: 'Resources', 
      href: '/bookings/history' 
    },
    { 
      title: 'Documentation', 
      href: '/resources/documentation' 
    },
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredSections = documentationSections.map(section => ({
    ...section,
    articles: section.articles.filter(article =>
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(section => section.articles.length > 0);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Documentation" />
      <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
        {/* Header */}
        <div className="space-y-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Documentation</h1>
            <p className="text-muted-foreground">
              Comprehensive guides and resources for effective waste management.
            </p>
          </div>

          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search documentation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="rounded-lg bg-primary/10 p-2">
                <FileText className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {documentationSections.reduce((acc, section) => acc + section.articles.length, 0)}
                </p>
                <p className="text-xs text-muted-foreground">Total Articles</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="rounded-lg bg-primary/10 p-2">
                <BookOpen className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{documentationSections.length}</p>
                <p className="text-xs text-muted-foreground">Categories</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="rounded-lg bg-primary/10 p-2">
                <Clock className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">24/7</p>
                <p className="text-xs text-muted-foreground">Available</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Documentation Sections */}
        <div className="space-y-6">
          {filteredSections.length === 0 && searchQuery ? (
            <Card>
              <CardContent className="py-8 text-center">
                <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">No results found</h3>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your search terms or browse all documentation below.
                </p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => setSearchQuery('')}
                >
                  Clear Search
                </Button>
              </CardContent>
            </Card>
          ) : (
            filteredSections.map((section, sectionIndex) => {
              const SectionIcon = sectionIcons[section.title as keyof typeof sectionIcons] || BookOpen;
              
              return (
                <Card key={sectionIndex}>
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <SectionIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">{section.title}</CardTitle>
                        <CardDescription>{section.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                      {section.articles.map((article, articleIndex) => (
                        <Link
                          key={articleIndex}
                          href={`/resources/documentation/${article.slug}`}
                          className="group"
                        >
                          <Card className="h-full hover:shadow-md transition-all duration-200 group-hover:border-primary/20">
                            <CardContent className="p-4">
                              <div className="space-y-3">
                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="font-semibold text-sm group-hover:text-primary transition-colors line-clamp-2">
                                    {article.title}
                                  </h4>
                                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                                </div>
                                
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                  {article.description}
                                </p>
                                
                                <div className="flex items-center justify-between">
                                  <Badge variant="secondary" className="text-xs">
                                    <Clock className="mr-1 h-3 w-3" />
                                    Updated {formatDate(article.updated_at)}
                                  </Badge>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Help Section */}
        <Card>
          <CardContent className="py-6">
            <div className="text-center space-y-3">
              <h3 className="font-semibold">Need more help?</h3>
              <p className="text-sm text-muted-foreground">
                Can't find the information you're looking for? Contact our support team for personalized assistance.
              </p>
              <Link href="/resources/support">
                <Button>
                  Contact Support
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}