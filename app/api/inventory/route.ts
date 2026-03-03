import { sql } from "@/lib/db"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const branchId = request.nextUrl.searchParams.get("branchId")

    let inventory
    if (branchId) {
      inventory = await sql`
        SELECT
          i.id, i.stock_quantity, i.reorder_level, i.last_updated,
          p.name as product_name, p.code as product_code, p.category, p.unit_price,
          b.name as branch_name, b.type as branch_type
        FROM inventory i
        JOIN products p ON p.id = i.product_id
        JOIN branches b ON b.id = i.branch_id
        WHERE i.branch_id = ${branchId}
        ORDER BY i.stock_quantity ASC
      `
    } else {
      inventory = await sql`
        SELECT
          i.id, i.stock_quantity, i.reorder_level, i.last_updated,
          p.name as product_name, p.code as product_code, p.category, p.unit_price,
          b.name as branch_name, b.type as branch_type
        FROM inventory i
        JOIN products p ON p.id = i.product_id
        JOIN branches b ON b.id = i.branch_id
        ORDER BY i.stock_quantity ASC
      `
    }

    const branches = await sql`SELECT id, name, type FROM branches ORDER BY name`

    // Summary stats
    const totalItems = inventory.length
    const lowStock = inventory.filter(
      (i: { stock_quantity: number; reorder_level: number }) =>
        i.stock_quantity <= i.reorder_level
    ).length
    const outOfStock = inventory.filter(
      (i: { stock_quantity: number }) => i.stock_quantity === 0
    ).length

    return NextResponse.json({
      inventory,
      branches,
      summary: { totalItems, lowStock, outOfStock },
    })
  } catch (error) {
    console.error("Inventory API error:", error)
    return NextResponse.json({ error: "Failed to load inventory" }, { status: 500 })
  }
}
