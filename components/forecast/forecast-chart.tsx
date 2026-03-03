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
  ReferenceLine,
} from "recharts"

interface ForecastData {
  historical: { date: string; value: number }[]
  predictions: { date: string; predicted: number }[]
}

export function ForecastChart({ data }: { data: ForecastData }) {
  // Merge historical and forecast data for a single chart
  const chartData = [
    ...data.historical.map((h) => ({
      date: h.date,
      actual: h.value,
      forecast: null as number | null,
    })),
    // Add the last historical point as the start of forecast line
    {
      date: data.historical[data.historical.length - 1].date,
      actual: data.historical[data.historical.length - 1].value,
      forecast: data.historical[data.historical.length - 1].value,
    },
    ...data.predictions.map((p) => ({
      date: p.date,
      actual: null as number | null,
      forecast: p.predicted,
    })),
  ]

  const lastHistoricalDate = data.historical[data.historical.length - 1].date

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-card-foreground">Demand Forecast</CardTitle>
        <CardDescription>
          Historical demand (solid) vs. predicted demand (dashed). The vertical
          line marks where the forecast begins.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "#6b7280" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#6b7280" }}
                tickLine={false}
                axisLine={false}
                label={{
                  value: "Qty Sold",
                  angle: -90,
                  position: "insideLeft",
                  style: { fill: "#9ca3af", fontSize: 12 },
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              />
              <ReferenceLine
                x={lastHistoricalDate}
                stroke="#9ca3af"
                strokeDasharray="4 4"
                label={{
                  value: "Forecast Start",
                  position: "top",
                  fill: "#9ca3af",
                  fontSize: 11,
                }}
              />
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#0d9488"
                strokeWidth={2}
                dot={{ fill: "#0d9488", r: 3 }}
                connectNulls={false}
                name="Actual"
              />
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#6366f1"
                strokeWidth={2}
                strokeDasharray="6 3"
                dot={{ fill: "#6366f1", r: 3 }}
                connectNulls={false}
                name="Forecast"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
