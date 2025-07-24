import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Clock, Calendar, BookOpen, Share2, MessageCircle, Printer } from 'lucide-react';
import { BreadcrumbItem } from '@/types';
import AppLayout from '@/layouts/app-layout';

interface Article {
  title: string;
  slug: string;
  content: string;
  updated_at: string;
  reading_time: string;
}

interface DocumentationArticleProps {
  article: Article;
}

export default function DocumentationArticle({ article }: DocumentationArticleProps) {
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
    { 
      title: article.title, 
      href: `/resources/documentation/${article.slug}` 
    },
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      // You could show a toast notification here
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={article.title} />
      <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
        {/* Back Navigation */}
        <div className="flex items-center gap-4">
          <Link href="/documentation">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Documentation
            </Button>
          </Link>
        </div>

        {/* Article Header */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">{article.title}</h1>
                
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Updated {formatDate(article.updated_at)}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {article.reading_time}
                  </div>
                  <Badge variant="secondary">
                    <BookOpen className="mr-1 h-3 w-3" />
                    Documentation
                  </Badge>
                </div>
              </div>

              <Separator />

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" size="sm" onClick={handlePrint}>
                  <Printer className="mr-2 h-4 w-4" />
                  Print
                </Button>
                <Button variant="outline" size="sm" onClick={handleShare}>
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </Button>
                <Link href="/resources/support">
                  <Button variant="outline" size="sm">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Get Help
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Article Content */}
        <Card>
          <CardContent className="pt-6">
            <div className="prose prose-gray max-w-none">
              {/* Table of Contents (if content is long) */}
              <div className="bg-muted/50 rounded-lg p-4 mb-6">
                <h3 className="text-sm font-semibold mb-2 text-primary">Table of Contents</h3>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li><a href="#overview" className="hover:text-primary">Overview</a></li>
                  <li><a href="#requirements" className="hover:text-primary">Requirements</a></li>
                  <li><a href="#step-by-step" className="hover:text-primary">Step-by-Step Guide</a></li>
                  <li><a href="#best-practices" className="hover:text-primary">Best Practices</a></li>
                  <li><a href="#troubleshooting" className="hover:text-primary">Troubleshooting</a></li>
                </ul>
              </div>

              {/* Article Content */}
              <div className="space-y-6">
                <section id="overview">
                  <h2 className="text-2xl font-bold mb-4">Overview</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {article.content}
                  </p>
                  <p className="text-muted-foreground leading-relaxed mt-4">
                    This comprehensive guide will walk you through everything you need to know about this topic. 
                    We'll cover the fundamental concepts, practical implementation steps, and best practices to 
                    ensure you can successfully apply this information in your waste management operations.
                  </p>
                </section>

                <section id="requirements">
                  <h2 className="text-2xl font-bold mb-4">Requirements</h2>
                  <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
                    <div className="flex">
                      <div className="ml-3">
                        <p className="text-sm text-blue-700">
                          <strong>Important:</strong> Make sure you have all necessary permits and documentation 
                          before proceeding with waste management activities.
                        </p>
                      </div>
                    </div>
                  </div>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    <li>Valid waste management license</li>
                    <li>Appropriate safety equipment and containers</li>
                    <li>Staff training and certification</li>
                    <li>Compliance documentation</li>
                  </ul>
                </section>

                <section id="step-by-step">
                  <h2 className="text-2xl font-bold mb-4">Step-by-Step Guide</h2>
                  <div className="space-y-4">
                    <div className="border-l-4 border-primary pl-4">
                      <h3 className="font-semibold mb-2">Step 1: Preparation</h3>
                      <p className="text-muted-foreground">
                        Begin by gathering all necessary materials and ensuring your workspace is properly prepared 
                        according to safety guidelines.
                      </p>
                    </div>
                    <div className="border-l-4 border-primary pl-4">
                      <h3 className="font-semibold mb-2">Step 2: Implementation</h3>
                      <p className="text-muted-foreground">
                        Follow the established procedures carefully, ensuring all safety protocols are maintained 
                        throughout the process.
                      </p>
                    </div>
                    <div className="border-l-4 border-primary pl-4">
                      <h3 className="font-semibold mb-2">Step 3: Documentation</h3>
                      <p className="text-muted-foreground">
                        Complete all required documentation and maintain proper records for compliance purposes.
                      </p>
                    </div>
                  </div>
                </section>

                <section id="best-practices">
                  <h2 className="text-2xl font-bold mb-4">Best Practices</h2>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h3 className="font-semibold text-green-800 mb-2">Pro Tips</h3>
                    <ul className="list-disc list-inside space-y-1 text-green-700 text-sm">
                      <li>Always double-check compliance requirements before starting</li>
                      <li>Maintain detailed records of all activities</li>
                      <li>Regular training updates for all staff members</li>
                      <li>Establish clear communication protocols</li>
                    </ul>
                  </div>
                </section>

                <section id="troubleshooting">
                  <h2 className="text-2xl font-bold mb-4">Troubleshooting</h2>
                  <div className="space-y-4">
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                      <h3 className="font-semibold text-amber-800 mb-2">Common Issues</h3>
                      <p className="text-amber-700 text-sm">
                        If you encounter any issues during implementation, refer to our troubleshooting guide 
                        or contact our support team for immediate assistance.
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Related Articles */}
        <Card>
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-4">Related Articles</h3>
            <div className="grid gap-3 md:grid-cols-2">
              <Link href="/resources/documentation/managing-practices" className="group">
                <div className="p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <h4 className="font-medium text-sm group-hover:text-primary">Managing Your Practices</h4>
                  <p className="text-xs text-muted-foreground">Learn how to add and manage healthcare practices</p>
                </div>
              </Link>
              <Link href="/resources/documentation/infectious-waste" className="group">
                <div className="p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <h4 className="font-medium text-sm group-hover:text-primary">Infectious Waste Guidelines</h4>
                  <p className="text-xs text-muted-foreground">Proper handling of infectious materials</p>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Feedback Section */}
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-3">
              <h3 className="font-semibold">Was this article helpful?</h3>
              <p className="text-sm text-muted-foreground">
                Let us know if you found this documentation useful or if you have suggestions for improvement.
              </p>
              <div className="flex justify-center gap-2">
                <Button variant="outline" size="sm">
                  👍 Yes, helpful
                </Button>
                <Button variant="outline" size="sm">
                  👎 Needs improvement
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}