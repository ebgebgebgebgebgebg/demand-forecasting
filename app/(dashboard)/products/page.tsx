"use client"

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
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const categoryColors: Record<string, string> = {
  prescription: "bg-blue-100 text-blue-800",
  otc: "bg-emerald-100 text-emerald-800",
  supplements: "bg-amber-100 text-amber-800",
  generics: "bg-slate-100 text-slate-800",
}

export default function ProductsPage() {
  const { data, error, isLoading } = useSWR("/api/products", fetcher)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Products</h2>
        <p className="text-muted-foreground">
          Product catalog with sales performance metrics.
        </p>
      </div>

      {error && <p className="text-destructive">Failed to load products.</p>}

      {isLoading || !data ? (
        <Skeleton className="h-[600px] rounded-xl" />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-card-foreground">
              Product Catalog ({data.products.length} products)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Product Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Unit Price</TableHead>
                    <TableHead className="text-right">Total Sold</TableHead>
                    <TableHead className="text-right">Total Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.products.map(
                    (p: {
                      id: number
                      code: string
                      name: string
                      category: string
                      unit_price: string
                      total_sold: string
                      total_revenue: string
                    }) => (
                      <TableRow key={p.id}>
                        <TableCell className="font-mono text-sm text-muted-foreground">
                          {p.code}
                        </TableCell>
                        <TableCell className="font-medium text-foreground">{p.name}</TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={`capitalize ${categoryColors[p.category] || ""}`}
                          >
                            {p.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right text-foreground">
                          P{Number(p.unit_price).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right text-foreground">
                          {Number(p.total_sold).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-medium text-foreground">
                          P{Number(p.total_revenue).toLocaleString("en-PH", {
                            minimumFractionDigits: 2,
                          })}
                        </TableCell>
                      </TableRow>
                    )
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
