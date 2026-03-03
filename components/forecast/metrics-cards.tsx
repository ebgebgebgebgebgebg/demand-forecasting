"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Target, Activity, Hash, Calendar } from "lucide-react"

interface Metrics {
  mape: number
  rmse: number
  smaWindow: number
  seasonLength: number
}

function getMapeRating(mape: number): { label: string; color: string } {
  if (mape <= 10) return { label: "Excellent", color: "text-emerald-600" }
  if (mape <= 20) return { label: "Good", color: "text-teal-600" }
  if (mape <= 30) return { label: "Fair", color: "text-amber-600" }
  return { label: "Needs Improvement", color: "text-red-600" }
}

export function MetricsCards({ metrics }: { metrics: Metrics }) {
  const mapeRating = getMapeRating(metrics.mape)

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            MAPE
          </CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-card-foreground">
            {metrics.mape.toFixed(2)}%
          </div>
          <p className={`text-xs font-medium mt-1 ${mapeRating.color}`}>
            {mapeRating.label}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Mean Absolute Percentage Error
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            RMSE
          </CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-card-foreground">
            {metrics.rmse.toFixed(2)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Root Mean Squared Error (units)
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            SMA Window
          </CardTitle>
          <Hash className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-card-foreground">
            {metrics.smaWindow} months
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Moving average period
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Season Length
          </CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-card-foreground">
            {metrics.seasonLength} months
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Seasonal cycle period
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
