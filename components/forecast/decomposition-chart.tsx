"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface DecompositionPoint {
  date: string
  original: number
  trend: number | null
  seasonal: number
  residual: number | null
}

export function DecompositionChart({ data }: { data: DecompositionPoint[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-card-foreground">Seasonal Decomposition</CardTitle>
        <CardDescription>
          Breakdown: Original = Trend + Seasonal + Residual
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="trend">
          <TabsList className="mb-4">
            <TabsTrigger value="trend">Trend</TabsTrigger>
            <TabsTrigger value="seasonal">Seasonal</TabsTrigger>
            <TabsTrigger value="residual">Residual</TabsTrigger>
          </TabsList>

          <TabsContent value="trend">
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6b7280" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }} />
                  <Line type="monotone" dataKey="original" stroke="#94a3b8" strokeWidth={1} dot={false} name="Original" />
                  <Line type="monotone" dataKey="trend" stroke="#0d9488" strokeWidth={2} dot={false} name="Trend" connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              The trend line (teal) shows the underlying direction of demand after removing noise and seasonality. Computed using a centered moving average.
            </p>
          </TabsContent>

          <TabsContent value="seasonal">
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6b7280" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }} />
                  <Line type="monotone" dataKey="seasonal" stroke="#f59e0b" strokeWidth={2} dot={false} name="Seasonal" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              The seasonal pattern shows recurring demand cycles. Positive values mean above-average demand for that period; negative means below-average. This captures patterns like rainy-season spikes for cold medicines.
            </p>
          </TabsContent>

          <TabsContent value="residual">
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6b7280" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }} />
                  <Line type="monotone" dataKey="residual" stroke="#ef4444" strokeWidth={1.5} dot={false} name="Residual" connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Residuals are what remain after removing trend and seasonal effects. Ideally, residuals should be small and random -- large spikes may indicate unusual events (e.g., a promotion or supply disruption).
            </p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
