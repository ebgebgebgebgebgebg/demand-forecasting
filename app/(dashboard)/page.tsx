"use client"

import useSWR from "swr"
import { KPICards } from "@/components/dashboard/kpi-cards"
import { MonthlySalesChart } from "@/components/dashboard/monthly-sales-chart"
import { CategoryChart } from "@/components/dashboard/category-chart"
import { TopProductsTable } from "@/components/dashboard/top-products-table"
import { Skeleton } from "@/components/ui/skeleton"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function DashboardPage() {
  const { data, error, isLoading, mutate } = useSWR("/api/dashboard", fetcher, {
    refreshInterval: 5000, 
    revalidateOnFocus: true,
  })

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-destructive">Failed to load dashboard data.</p>
      </div>
    )
  }

  if (isLoading || !data) {
    return (
      <div className="flex flex-col gap-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[120px] rounded-xl" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-[380px] rounded-xl lg:col-span-2" />
          <Skeleton className="h-[380px] rounded-xl" />
        </div>
        <Skeleton className="h-[400px] rounded-xl" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Dashboard</h2>
          <p className="text-muted-foreground">
            Real-time sales performance and metrics for Prosel Pharmacy.
          </p>
        </div>
        {/* Optional: A manual refresh button that triggers SWR mutate */}
        <button 
          onClick={() => mutate()} 
          className="text-xs bg-secondary px-3 py-1 rounded-md hover:opacity-80"
        >
          Sync Now
        </button>
      </div>

      <KPICards data={data.kpis} />

      <div className="grid gap-4 lg:grid-cols-3">
        <MonthlySalesChart data={data.monthlySales} />
        <CategoryChart data={data.categoryBreakdown} />
      </div>

      <TopProductsTable data={data.topProducts} />
    </div>
  )
}