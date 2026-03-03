import { sql } from "@/lib/db"
import { NextRequest, NextResponse } from "next/server"
import { forecast } from "@/lib/forecasting"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const productId = searchParams.get("productId")
    const branchId = searchParams.get("branchId") || "1"
    const smaWindow = parseInt(searchParams.get("smaWindow") || "3")
    const forecastHorizon = parseInt(searchParams.get("horizon") || "6")

    // Get all products for the selector
    const products = await sql`SELECT id, name, code FROM products ORDER BY name`

    // If no product selected, return just the product list
    if (!productId) {
      return NextResponse.json({ products, forecast: null })
    }

    // Get monthly aggregated sales data for this product + branch
    const monthlySales = await sql`
      SELECT
        TO_CHAR(transaction_date, 'YYYY-MM') as month,
        SUM(quantity_sold) as total_qty,
        SUM(sales_amount) as total_revenue
      FROM sales_transactions
      WHERE product_id = ${productId} AND branch_id = ${branchId}
      GROUP BY TO_CHAR(transaction_date, 'YYYY-MM')
      ORDER BY month ASC
    `

    if (monthlySales.length < 3) {
      return NextResponse.json({
        products,
        forecast: null,
        error: "Not enough historical data for this product. Need at least 3 months.",
      })
    }

    // Transform into time series format
    const timeSeriesData = monthlySales.map((row) => ({
      date: row.month,
      value: Number(row.total_qty),
    }))

    // Set season length based on available data
    const seasonLength = Math.min(12, timeSeriesData.length)

    // Run forecast
    const result = forecast(
      timeSeriesData,
      smaWindow,
      seasonLength,
      forecastHorizon
    )

    // Save forecast results to database
    for (const fc of result.forecasts) {
      await sql`
        INSERT INTO forecasts (product_id, branch_id, forecast_date, predicted_quantity, model_type, mape, rmse)
        VALUES (${productId}, ${branchId}, ${fc.date}, ${fc.predicted}, 'SMA + Seasonal Decomposition', ${result.mape}, ${result.rmse})
      `
    }

    return NextResponse.json({
      products,
      forecast: {
        historical: timeSeriesData,
        predictions: result.forecasts,
        decomposition: result.decomposition,
        metrics: {
          mape: result.mape,
          rmse: result.rmse,
          smaWindow: result.smaWindow,
          seasonLength: result.seasonLength,
        },
      },
    })
  } catch (error) {
    console.error("Forecast API error:", error)
    return NextResponse.json(
      { error: "Failed to generate forecast" },
      { status: 500 }
    )
  }
}
