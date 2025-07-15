import { Button, buttonVariants } from "@/components/ui/button";
import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem, } from "@/types";
import { Head, Link } from "@inertiajs/react";
import { Plus } from "lucide-react";

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
  },
];


export default function userIndex() {

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Business" />
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
          <div className="flex flex-end justify-end">
            <div>
              <Button asChild>
                <Link className={buttonVariants({ variant: 'outline' })} href={route('admin.users.show', 1)}><Plus/>Create Collection</Link>
              </Button>
            </div>
          </div>
        </div>
    </AppLayout>
  )
}
