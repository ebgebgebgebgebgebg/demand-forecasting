import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const products = await sql`
      SELECT
        p.id, p.code, p.name, p.category, p.unit_price, p.created_at,
        COALESCE(SUM(st.quantity_sold), 0) as total_sold,
        COALESCE(SUM(st.sales_amount), 0) as total_revenue
      FROM products p
      LEFT JOIN sales_transactions st ON st.product_id = p.id
      GROUP BY p.id, p.code, p.name, p.category, p.unit_price, p.created_at
      ORDER BY total_revenue DESC
    `

    return NextResponse.json({ products })
  } catch (error) {
    console.error("Products API error:", error)
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 })
  }
}
