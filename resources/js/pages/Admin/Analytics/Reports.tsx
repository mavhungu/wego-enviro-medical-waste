import AppSidebarLayout from "@/layouts/app/app-sidebar-layout"
import { Head, router, usePage } from "@inertiajs/react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { BreadcrumbItem } from "@/types"
import { format } from "date-fns"

const breadcrumbs: BreadcrumbItem[] = [
  { title: "Admin", href: "/admin" },
  { title: "Analytics", href: "/admin/reports" },
]

interface Props {
  reports: any
  reportType: string
  reportTypes: Record<string, string>
  startDate: string
  endDate: string
}

export default function Reports() {
  const { props } = usePage()
  const { reports, reportType, reportTypes, startDate, endDate } = props as any as Props

  const [type, setType] = useState(reportType)
  const [start, setStart] = useState(startDate)
  const [end, setEnd] = useState(endDate)

  const handleFilter = () => {
    router.get(route("admin.analytics.reports"), {
      type,
      start_date: start,
      end_date: end,
    })
  }

  return (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>
      <Head title="Analytics Reports" />
      <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
        <Card>
          <CardHeader>
            <CardTitle>Filter Reports</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>Report Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(reportTypes).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Start Date</Label>
              <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div>
              <Label>End Date</Label>
              <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
            <div className="flex items-end">
              <Button className="w-full" onClick={handleFilter}>
                Apply
              </Button>
            </div>
          </CardContent>
        </Card>

        {type === "bookings" && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <Stat title="Total" value={reports.summary?.total_bookings} />
                <Stat title="Completed" value={reports.summary?.completed} />
                <Stat title="Cancelled" value={reports.summary?.cancelled} />
                <Stat title="Total Weight (kg)" value={reports.summary?.total_weight} />
                <Stat title="Avg Weight (kg)" value={reports.summary?.avg_weight} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Daily Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left border-b">
                      <th className="py-2">Date</th>
                      <th>Bookings</th>
                      <th>Weight (kg)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.daily_breakdown?.map((row: any) => (
                      <tr key={row.date} className="border-b">
                        <td className="py-2">{format(new Date(row.date), "yyyy-MM-dd")}</td>
                        <td>{row.bookings}</td>
                        <td>{row.weight}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppSidebarLayout>
  )
}

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <div className="bg-muted rounded-xl p-4 text-center">
      <div className="text-sm text-muted-foreground">{title}</div>
      <div className="text-xl font-bold">{value ?? 0}</div>
    </div>
  )
}
