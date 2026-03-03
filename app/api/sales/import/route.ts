import { sql } from "@/lib/db"
import { NextRequest, NextResponse } from "next/server"
import * as XLSX from "xlsx"
import { parseRows } from "@/lib/excel-parser"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Read file buffer
    const arrayBuffer = await file.arrayBuffer()
    const workbook = XLSX.read(arrayBuffer, { type: "array" })

    // Use first sheet
    const sheetName = workbook.SheetNames[0]
    const sheet = workbook.Sheets[sheetName]
    const rawRows = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[]

    // Parse and validate rows
    const { rows, errors } = parseRows(rawRows)

    if (rows.length === 0) {
      return NextResponse.json({
        success: false,
        imported: 0,
        errors,
        message: "No valid rows found in the file",
      })
    }

    // Process each valid row
    let imported = 0

    for (const row of rows) {
      // Ensure branch exists (auto-create if not)
      let [branch] = await sql`
        SELECT id FROM branches WHERE name = ${row.branch}
      `
      if (!branch) {
        const [newBranch] = await sql`
          INSERT INTO branches (name, type) VALUES (${row.branch}, 'store')
          RETURNING id
        `
        branch = newBranch
      }

      // Ensure product exists (auto-create if not)
      let [product] = await sql`
        SELECT id FROM products WHERE code = ${row.product_code} OR name = ${row.product_name}
      `
      if (!product) {
        const [newProduct] = await sql`
          INSERT INTO products (code, name, category, unit_price)
          VALUES (${row.product_code}, ${row.product_name}, ${row.category},
            ${row.quantity_sold > 0 ? (row.sales_amount / row.quantity_sold).toFixed(2) : 0})
          RETURNING id
        `
        product = newProduct
      }

      // Insert the sales transaction
      await sql`
        INSERT INTO sales_transactions (branch_id, product_id, transaction_date, quantity_sold, sales_amount)
        VALUES (${branch.id}, ${product.id}, ${row.transaction_date}, ${row.quantity_sold}, ${row.sales_amount})
      `
      imported++
    }

    return NextResponse.json({
      success: true,
      imported,
      errors,
      message: `Successfully imported ${imported} of ${rows.length + errors.length} rows`,
    })
  } catch (error) {
    console.error("Import error:", error)
    return NextResponse.json(
      { error: "Failed to import file. Please check the format." },
      { status: 500 }
    )
  }
}
