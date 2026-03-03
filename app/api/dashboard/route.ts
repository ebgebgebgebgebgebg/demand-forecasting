export const revalidate = 0;
import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    // KPI: Total sales revenue
    const [totalRevenue] = await sql`
      SELECT COALESCE(SUM(sales_amount), 0) as total FROM sales_transactions
    `

    // KPI: Total units sold
    const [totalUnits] = await sql`
      SELECT COALESCE(SUM(quantity_sold), 0) as total FROM sales_transactions
    `

    // KPI: Total products
    const [totalProducts] = await sql`
      SELECT COUNT(*) as total FROM products
    `

    // KPI: Low stock count (stock below reorder level)
    const [lowStock] = await sql`
      SELECT COUNT(*) as total FROM inventory WHERE stock_quantity <= reorder_level
    `

    // Monthly sales trend (last 12 months)
    const monthlySales = await sql`
      SELECT
        TO_CHAR(transaction_date, 'YYYY-MM') as month,
        SUM(sales_amount) as revenue,
        SUM(quantity_sold) as units
      FROM sales_transactions
      GROUP BY TO_CHAR(transaction_date, 'YYYY-MM')
      ORDER BY month ASC
    `

    // Top 10 products by revenue
    const topProducts = await sql`
      SELECT
        p.name,
        SUM(st.sales_amount) as revenue,
        SUM(st.quantity_sold) as units
      FROM sales_transactions st
      JOIN products p ON p.id = st.product_id
      GROUP BY p.name
      ORDER BY revenue DESC
      LIMIT 10
    `

    // Sales by category
    const categoryBreakdown = await sql`
      SELECT
        p.category,
        SUM(st.sales_amount) as revenue,
        SUM(st.quantity_sold) as units
      FROM sales_transactions st
      JOIN products p ON p.id = st.product_id
      GROUP BY p.category
      ORDER BY revenue DESC
    `

    // Recent transactions
    const recentTransactions = await sql`
      SELECT
        st.id,
        st.transaction_date,
        p.name as product_name,
        b.name as branch_name,
        st.quantity_sold,
        st.sales_amount
      FROM sales_transactions st
      JOIN products p ON p.id = st.product_id
      JOIN branches b ON b.id = st.branch_id
      ORDER BY st.transaction_date DESC, st.id DESC
      LIMIT 10
    `

    return NextResponse.json({
      kpis: {
        totalRevenue: Number(totalRevenue.total),
        totalUnits: Number(totalUnits.total),
        totalProducts: Number(totalProducts.total),
        lowStockCount: Number(lowStock.total),
      },
      monthlySales,
      topProducts,
      categoryBreakdown,
      recentTransactions,
    })
  } catch (error) {
    console.error("Dashboard API error:", error)
    return NextResponse.json(
      { error: "Failed to load dashboard data" },
      { status: 500 }
    )
  }
}
