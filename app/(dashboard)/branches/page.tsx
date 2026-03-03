"use client"

import { useState } from "react"
import useSWR from "swr"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Building2, DollarSign, Package, ArrowLeft } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function BranchesPage() {
  const [selectedBranch, setSelectedBranch] = useState<string>("")

  const params = new URLSearchParams()
  if (selectedBranch) params.set("branchId", selectedBranch)

  const { data, error, isLoading } = useSWR(
    `/api/branches?${params.toString()}`,
    fetcher
  )

  if (error) {
    return <p className="text-destructive">Failed to load branch data.</p>
  }

  if (isLoading || !data) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-[200px] rounded-xl" />
          <Skeleton className="h-[200px] rounded-xl" />
        </div>
      </div>
    )
  }

  // Branch detail view
  if (selectedBranch && data.branchDetail) {
    const branch = data.branches.find(
      (b: { id: number }) => b.id.toString() === selectedBranch
    )
    const detail = data.branchDetail

    const chartData = detail.monthlySales.map(
      (d: { month: string; revenue: string }) => ({
        month: d.month,
        revenue: Number(d.revenue),
      })
    )

    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedBranch("")}
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back
          </Button>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              {branch?.name}
            </h2>
            <p className="text-muted-foreground">{branch?.address}</p>
          </div>
          <Badge variant="secondary" className="ml-auto capitalize">
            {branch?.type}
          </Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">
                P{Number(branch?.total_revenue || 0).toLocaleString("en-PH", {
                  minimumFractionDigits: 2,
                })}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Units Sold</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">
                {Number(branch?.total_units || 0).toLocaleString()}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Products</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">{branch?.product_count}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-card-foreground">Monthly Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="branchGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#6b7280" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} tickLine={false} axisLine={false} tickFormatter={(v) => `P${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    formatter={(value: number) => [`P${value.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`, "Revenue"]}
                    contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#0d9488" strokeWidth={2} fill="url(#branchGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-card-foreground">Top Products</CardTitle>
              <CardDescription>By revenue at this branch</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Units</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detail.topProducts.map(
                    (p: { name: string; units: string; revenue: string }) => (
                      <TableRow key={p.name}>
                        <TableCell className="font-medium text-foreground">{p.name}</TableCell>
                        <TableCell className="text-right text-foreground">
                          {Number(p.units).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-medium text-foreground">
                          P{Number(p.revenue).toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                        </TableCell>
                      </TableRow>
                    )
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-card-foreground">Inventory Status</CardTitle>
              <CardDescription>Current stock at this branch</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Stock</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detail.inventory
                    .slice(0, 10)
                    .map(
                      (item: {
                        product_name: string
                        stock_quantity: number
                        reorder_level: number
                      }) => {
                        const isLow = item.stock_quantity <= item.reorder_level
                        return (
                          <TableRow key={item.product_name}>
                            <TableCell className="text-foreground">{item.product_name}</TableCell>
                            <TableCell className="text-right font-medium text-foreground">
                              {item.stock_quantity}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="secondary"
                                className={
                                  isLow
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-emerald-100 text-emerald-800"
                                }
                              >
                                {isLow ? "Low" : "OK"}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        )
                      }
                    )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Branch list view
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Branches</h2>
        <p className="text-muted-foreground">
          View and compare performance across all branches and warehouses.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {data.branches.map(
          (branch: {
            id: number
            name: string
            address: string
            type: string
            total_revenue: string
            total_units: string
            product_count: string
          }) => (
            <Card
              key={branch.id}
              className="cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => setSelectedBranch(branch.id.toString())}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-card-foreground">{branch.name}</CardTitle>
                  <Badge variant="secondary" className="capitalize">
                    {branch.type}
                  </Badge>
                </div>
                <CardDescription>{branch.address}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-lg font-bold text-foreground">
                      P{(Number(branch.total_revenue) / 1000).toFixed(0)}k
                    </p>
                    <p className="text-xs text-muted-foreground">Revenue</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-foreground">
                      {Number(branch.total_units).toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">Units Sold</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-foreground">{branch.product_count}</p>
                    <p className="text-xs text-muted-foreground">Products</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        )}
      </div>
    </div>
  )
}
