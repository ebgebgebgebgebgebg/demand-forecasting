import { sql } from "@/lib/db"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const branchId = request.nextUrl.searchParams.get("branchId")

    // Get all branches with aggregated stats
    const branches = await sql`
      SELECT
        b.id, b.name, b.address, b.type,
        COALESCE(SUM(st.sales_amount), 0) as total_revenue,
        COALESCE(SUM(st.quantity_sold), 0) as total_units,
        COUNT(DISTINCT st.product_id) as product_count
      FROM branches b
      LEFT JOIN sales_transactions st ON st.branch_id = b.id
      GROUP BY b.id, b.name, b.address, b.type
      ORDER BY total_revenue DESC
    `

    let branchDetail = null

    if (branchId) {
      // Monthly sales for the selected branch
      const monthlySales = await sql`
        SELECT
          TO_CHAR(transaction_date, 'YYYY-MM') as month,
          SUM(sales_amount) as revenue,
          SUM(quantity_sold) as units
        FROM sales_transactions
        WHERE branch_id = ${branchId}
        GROUP BY TO_CHAR(transaction_date, 'YYYY-MM')
        ORDER BY month ASC
      `

      // Top products for this branch
      const topProducts = await sql`
        SELECT
          p.name,
          SUM(st.sales_amount) as revenue,
          SUM(st.quantity_sold) as units
        FROM sales_transactions st
        JOIN products p ON p.id = st.product_id
        WHERE st.branch_id = ${branchId}
        GROUP BY p.name
        ORDER BY revenue DESC
        LIMIT 10
      `

      // Inventory for this branch
      const inventory = await sql`
        SELECT
          i.stock_quantity, i.reorder_level,
          p.name as product_name, p.category
        FROM inventory i
        JOIN products p ON p.id = i.product_id
        WHERE i.branch_id = ${branchId}
        ORDER BY i.stock_quantity ASC
      `

      branchDetail = { monthlySales, topProducts, inventory }
    }

    return NextResponse.json({ branches, branchDetail })
  } catch (error) {
    console.error("Branches API error:", error)
    return NextResponse.json({ error: "Failed to load branches" }, { status: 500 })
  }
}
