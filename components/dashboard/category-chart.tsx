"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"

interface CategoryData {
  category: string
  revenue: string
  units: string
}

const COLORS = ["#0d9488", "#6366f1", "#f59e0b", "#a855f7"]

const categoryLabels: Record<string, string> = {
  prescription: "Prescription",
  otc: "OTC",
  supplements: "Supplements",
  generics: "Generics",
}

export function CategoryChart({ data }: { data: CategoryData[] }) {
  const chartData = data.map((d) => ({
    category: categoryLabels[d.category] || d.category,
    revenue: Number(d.revenue),
    units: Number(d.units),
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-card-foreground">Sales by Category</CardTitle>
        <CardDescription>Revenue breakdown by product type</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                type="number"
                tick={{ fontSize: 12, fill: "#6b7280" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `P${(v / 1000).toFixed(0)}k`}
              />
              <YAxis
                type="category"
                dataKey="category"
                tick={{ fontSize: 12, fill: "#6b7280" }}
                tickLine={false}
                axisLine={false}
                width={100}
              />
              <Tooltip
                formatter={(value: number) => [
                  `P${value.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`,
                  "Revenue",
                ]}
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                {chartData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
