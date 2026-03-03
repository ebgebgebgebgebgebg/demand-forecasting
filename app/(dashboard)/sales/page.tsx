"use client"

import { useState } from "react"
import useSWR from "swr"
import { ExcelUpload } from "@/components/sales/excel-upload"
import { SalesTable } from "@/components/sales/sales-table"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Search } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function SalesPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")

  const queryParams = new URLSearchParams({ page: page.toString(), limit: "50" })
  if (search) queryParams.set("product", search)

  const { data, error, isLoading, mutate } = useSWR(
    `/api/sales?${queryParams.toString()}`,
    fetcher
  )

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Sales</h2>
        <p className="text-muted-foreground">
          View, search, and import sales transaction data.
        </p>
      </div>

      <ExcelUpload onSuccess={() => mutate()} />

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by product name..."
          className="pl-10"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
      </div>

      {error && (
        <p className="text-destructive">Failed to load sales data.</p>
      )}

      {isLoading || !data ? (
        <Skeleton className="h-[500px] rounded-xl" />
      ) : (
        <SalesTable
          transactions={data.transactions}
          pagination={data.pagination}
          onPageChange={setPage}
        />
      )}
    </div>
  )
}
