"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface TopProduct {
  name: string
  revenue: string
  units: string
}

export function TopProductsTable({ data }: { data: TopProduct[] }) {
  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-card-foreground">Top Selling Products</CardTitle>
        <CardDescription>Ranked by total revenue</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8">#</TableHead>
              <TableHead>Product</TableHead>
              <TableHead className="text-right">Units Sold</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((product, i) => (
              <TableRow key={product.name}>
                <TableCell className="font-medium text-muted-foreground">
                  {i + 1}
                </TableCell>
                <TableCell className="font-medium text-foreground">
                  {product.name}
                </TableCell>
                <TableCell className="text-right text-foreground">
                  {Number(product.units).toLocaleString()}
                </TableCell>
                <TableCell className="text-right font-medium text-foreground">
                  P{Number(product.revenue).toLocaleString("en-PH", {
                    minimumFractionDigits: 2,
                  })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
