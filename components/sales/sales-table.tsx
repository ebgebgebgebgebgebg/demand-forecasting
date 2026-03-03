"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface Transaction {
  id: number
  transaction_date: string
  product_name: string
  product_code: string
  category: string
  branch_name: string
  quantity_sold: number
  sales_amount: string
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

const categoryColors: Record<string, string> = {
  prescription: "bg-blue-100 text-blue-800",
  otc: "bg-emerald-100 text-emerald-800",
  supplements: "bg-amber-100 text-amber-800",
  generics: "bg-slate-100 text-slate-800",
}

export function SalesTable({
  transactions,
  pagination,
  onPageChange,
}: {
  transactions: Transaction[]
  pagination: Pagination
  onPageChange: (page: number) => void
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-card-foreground">Sales Transactions</CardTitle>
        <p className="text-sm text-muted-foreground">
          {pagination.total.toLocaleString()} total records
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="text-foreground whitespace-nowrap">
                    {new Date(tx.transaction_date).toLocaleDateString("en-PH", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </TableCell>
                  <TableCell className="font-medium text-foreground">
                    {tx.product_name}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={categoryColors[tx.category] || ""}
                    >
                      {tx.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-foreground">{tx.branch_name}</TableCell>
                  <TableCell className="text-right text-foreground">
                    {tx.quantity_sold}
                  </TableCell>
                  <TableCell className="text-right font-medium text-foreground">
                    P{Number(tx.sales_amount).toLocaleString("en-PH", {
                      minimumFractionDigits: 2,
                    })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {pagination.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Page {pagination.page} of {pagination.totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
