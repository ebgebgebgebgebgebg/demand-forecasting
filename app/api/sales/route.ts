import { sql } from "@/lib/db"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const branch = searchParams.get("branch")
    const product = searchParams.get("product")
    const offset = (page - 1) * limit

    let transactions
    let countResult

    if (branch && product) {
      transactions = await sql`
        SELECT st.id, st.transaction_date, p.name as product_name, p.code as product_code,
          p.category, b.name as branch_name, st.quantity_sold, st.sales_amount
        FROM sales_transactions st
        JOIN products p ON p.id = st.product_id
        JOIN branches b ON b.id = st.branch_id
        WHERE b.name ILIKE ${"%" + branch + "%"} AND p.name ILIKE ${"%" + product + "%"}
        ORDER BY st.transaction_date DESC, st.id DESC
        LIMIT ${limit} OFFSET ${offset}
      `
      countResult = await sql`
        SELECT COUNT(*) as total FROM sales_transactions st
        JOIN products p ON p.id = st.product_id
        JOIN branches b ON b.id = st.branch_id
        WHERE b.name ILIKE ${"%" + branch + "%"} AND p.name ILIKE ${"%" + product + "%"}
      `
    } else if (branch) {
      transactions = await sql`
        SELECT st.id, st.transaction_date, p.name as product_name, p.code as product_code,
          p.category, b.name as branch_name, st.quantity_sold, st.sales_amount
        FROM sales_transactions st
        JOIN products p ON p.id = st.product_id
        JOIN branches b ON b.id = st.branch_id
        WHERE b.name ILIKE ${"%" + branch + "%"}
        ORDER BY st.transaction_date DESC, st.id DESC
        LIMIT ${limit} OFFSET ${offset}
      `
      countResult = await sql`
        SELECT COUNT(*) as total FROM sales_transactions st
        JOIN branches b ON b.id = st.branch_id
        WHERE b.name ILIKE ${"%" + branch + "%"}
      `
    } else if (product) {
      transactions = await sql`
        SELECT st.id, st.transaction_date, p.name as product_name, p.code as product_code,
          p.category, b.name as branch_name, st.quantity_sold, st.sales_amount
        FROM sales_transactions st
        JOIN products p ON p.id = st.product_id
        JOIN branches b ON b.id = st.branch_id
        WHERE p.name ILIKE ${"%" + product + "%"}
        ORDER BY st.transaction_date DESC, st.id DESC
        LIMIT ${limit} OFFSET ${offset}
      `
      countResult = await sql`
        SELECT COUNT(*) as total FROM sales_transactions st
        JOIN products p ON p.id = st.product_id
        WHERE p.name ILIKE ${"%" + product + "%"}
      `
    } else {
      transactions = await sql`
        SELECT st.id, st.transaction_date, p.name as product_name, p.code as product_code,
          p.category, b.name as branch_name, st.quantity_sold, st.sales_amount
        FROM sales_transactions st
        JOIN products p ON p.id = st.product_id
        JOIN branches b ON b.id = st.branch_id
        ORDER BY st.transaction_date DESC, st.id DESC
        LIMIT ${limit} OFFSET ${offset}
      `
      countResult = await sql`SELECT COUNT(*) as total FROM sales_transactions`
    }

    const total = Number(countResult[0].total)

    return NextResponse.json({
      transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Sales API error:", error)
    return NextResponse.json({ error: "Failed to load sales data" }, { status: 500 })
  }
}
