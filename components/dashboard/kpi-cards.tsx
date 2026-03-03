"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, Package, Pill, AlertTriangle } from "lucide-react"

interface KPIs {
  totalRevenue: number
  totalUnits: number
  totalProducts: number
  lowStockCount: number
}

export function KPICards({ data }: { data: KPIs }) {
  const cards = [
    {
      title: "Total Revenue",
      value: `P${data.totalRevenue.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      description: "All-time sales revenue",
    },
    {
      title: "Units Sold",
      value: data.totalUnits.toLocaleString(),
      icon: Package,
      description: "Total units sold",
    },
    {
      title: "Products",
      value: data.totalProducts.toString(),
      icon: Pill,
      description: "Active products in catalog",
    },
    {
      title: "Low Stock Alerts",
      value: data.lowStockCount.toString(),
      icon: AlertTriangle,
      description: "Items below reorder level",
      highlight: data.lowStockCount > 0,
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <card.icon
              className={`h-4 w-4 ${
                "highlight" in card && card.highlight
                  ? "text-destructive"
                  : "text-muted-foreground"
              }`}
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">{card.value}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {card.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
