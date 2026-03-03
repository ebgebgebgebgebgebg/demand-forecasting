"use client"

import { useState } from "react"
import useSWR from "swr"
import { ForecastChart } from "@/components/forecast/forecast-chart"
import { DecompositionChart } from "@/components/forecast/decomposition-chart"
import { MetricsCards } from "@/components/forecast/metrics-cards"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Info } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function ForecastPage() {
  const [productId, setProductId] = useState("")
  const [smaWindow, setSmaWindow] = useState("3")
  const [horizon, setHorizon] = useState("6")

  const params = new URLSearchParams()
  if (productId) params.set("productId", productId)
  params.set("smaWindow", smaWindow)
  params.set("horizon", horizon)

  const { data, error, isLoading } = useSWR(
    `/api/forecast?${params.toString()}`,
    fetcher
  )

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Forecast</h2>
        <p className="text-muted-foreground">
          Generate demand forecasts using Simple Moving Average + Seasonal Decomposition.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-card-foreground">Forecast Parameters</CardTitle>
          <CardDescription>
            Select a product and adjust the model parameters below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="product">Product</Label>
              <Select value={productId} onValueChange={setProductId}>
                <SelectTrigger id="product">
                  <SelectValue placeholder="Select a product" />
                </SelectTrigger>
                <SelectContent>
                  {data?.products?.map(
                    (p: { id: number; name: string; code: string }) => (
                      <SelectItem key={p.id} value={p.id.toString()}>
                        {p.name}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="sma">SMA Window (months)</Label>
              <Select value={smaWindow} onValueChange={setSmaWindow}>
                <SelectTrigger id="sma">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2">2 months</SelectItem>
                  <SelectItem value="3">3 months (recommended)</SelectItem>
                  <SelectItem value="4">4 months</SelectItem>
                  <SelectItem value="6">6 months</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="horizon">Forecast Horizon</Label>
              <Select value={horizon} onValueChange={setHorizon}>
                <SelectTrigger id="horizon">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 months</SelectItem>
                  <SelectItem value="6">6 months (recommended)</SelectItem>
                  <SelectItem value="9">9 months</SelectItem>
                  <SelectItem value="12">12 months</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {!productId && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Select a product above to generate a demand forecast.
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <p className="text-destructive">Failed to load forecast data.</p>
      )}

      {data?.error && (
        <Alert variant="destructive">
          <AlertDescription>{data.error}</AlertDescription>
        </Alert>
      )}

      {isLoading && productId && (
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[120px] rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-[400px] rounded-xl" />
        </div>
      )}

      {data?.forecast && (
        <>
          <MetricsCards metrics={data.forecast.metrics} />

          <div className="grid gap-4 lg:grid-cols-2">
            <ForecastChart
              data={{
                historical: data.forecast.historical,
                predictions: data.forecast.predictions,
              }}
            />
            <DecompositionChart data={data.forecast.decomposition} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-card-foreground">Forecast Summary</CardTitle>
              <CardDescription>
                Predicted monthly demand for the next {horizon} months
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
                {data.forecast.predictions.map(
                  (p: { date: string; predicted: number }) => (
                    <div
                      key={p.date}
                      className="flex flex-col items-center rounded-lg border border-border bg-muted/50 p-3"
                    >
                      <span className="text-xs text-muted-foreground">
                        {p.date}
                      </span>
                      <span className="text-lg font-bold text-foreground">
                        {p.predicted}
                      </span>
                      <span className="text-xs text-muted-foreground">units</span>
                    </div>
                  )
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
