"use client"

import { useState } from "react"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Package, AlertTriangle, XCircle } from "lucide-react"
import { Progress } from "@/components/ui/progress"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function getStockStatus(stock: number, reorder: number) {
  if (stock === 0) return { label: "Out of Stock", variant: "destructive" as const, color: "bg-red-100 text-red-800" }
  if (stock <= reorder) return { label: "Low Stock", variant: "secondary" as const, color: "bg-amber-100 text-amber-800" }
  return { label: "In Stock", variant: "secondary" as const, color: "bg-emerald-100 text-emerald-800" }
}

export default function InventoryPage() {
  const [branchId, setBranchId] = useState("")

  const params = new URLSearchParams()
  if (branchId) params.set("branchId", branchId)

  const { data, error, isLoading } = useSWR(
    `/api/inventory?${params.toString()}`,
    fetcher
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Inventory</h2>
          <p className="text-muted-foreground">
            Monitor stock levels across all branches and warehouses.
          </p>
        </div>
        <Select value={branchId} onValueChange={setBranchId}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="All Branches" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Branches</SelectItem>
            {data?.branches?.map(
              (b: { id: number; name: string }) => (
                <SelectItem key={b.id} value={b.id.toString()}>
                  {b.name}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>
      </div>

      {error && <p className="text-destructive">Failed to load inventory data.</p>}

      {isLoading || !data ? (
        <Skeleton className="h-[600px] rounded-xl" />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Items
                </CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">{data.summary.totalItems}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Low Stock
                </CardTitle>
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-amber-600">{data.summary.lowStock}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Out of Stock
                </CardTitle>
                <XCircle className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive">{data.summary.outOfStock}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-card-foreground">Stock Levels</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Stock</TableHead>
                      <TableHead className="text-right">Reorder Level</TableHead>
                      <TableHead>Level</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.inventory.map(
                      (item: {
                        id: number
                        product_name: string
                        branch_name: string
                        category: string
                        stock_quantity: number
                        reorder_level: number
                      }) => {
                        const status = getStockStatus(
                          item.stock_quantity,
                          item.reorder_level
                        )
                        const stockPercent = Math.min(
                          100,
                          (item.stock_quantity / (item.reorder_level * 3)) * 100
                        )

                        return (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium text-foreground">
                              {item.product_name}
                            </TableCell>
                            <TableCell className="text-foreground">{item.branch_name}</TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="capitalize">
                                {item.category}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-medium text-foreground">
                              {item.stock_quantity}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              {item.reorder_level}
                            </TableCell>
                            <TableCell className="w-[120px]">
                              <Progress value={stockPercent} className="h-2" />
                            </TableCell>
                            <TableCell>
                              <Badge variant={status.variant} className={status.color}>
                                {status.label}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        )
                      }
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
