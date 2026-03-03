/**
 * Excel/CSV Import Parser
 *
 * HOW IT WORKS:
 * =============
 * 1. User uploads an Excel (.xlsx) or CSV (.csv) file
 * 2. The file is sent to the API route as FormData
 * 3. We use the 'xlsx' library to parse the file into a JSON array of rows
 * 4. Each row is validated against expected column mappings
 * 5. Valid rows are inserted into the sales_transactions table
 * 6. Products/branches that don't exist yet are auto-created
 *
 * EXPECTED COLUMNS:
 * - transaction_date: Date of sale (format: YYYY-MM-DD, MM/DD/YYYY, etc.)
 * - branch: Branch name or identifier
 * - product_name or product_code: Product identifier
 * - category: Product category (optional, defaults to 'generics')
 * - quantity_sold: Number of units sold
 * - sales_amount: Total revenue from sale
 */

export interface ParsedSalesRow {
  transaction_date: string
  branch: string
  product_name: string
  product_code: string
  category: string
  quantity_sold: number
  sales_amount: number
}

export interface ParseResult {
  rows: ParsedSalesRow[]
  errors: { row: number; message: string }[]
  totalRows: number
}

/**
 * Normalize column headers to our standard format
 * This handles variations like "Transaction Date", "trans_date", "Date", etc.
 */
function normalizeHeader(header: string): string {
  const h = header.toLowerCase().trim().replace(/[\s_-]+/g, "_")

  // Date columns
  if (
    h.includes("date") ||
    h.includes("transaction") ||
    h === "trans_date" ||
    h === "sale_date"
  )
    return "transaction_date"

  // Branch columns
  if (h.includes("branch") || h.includes("location") || h.includes("store"))
    return "branch"

  // Product name columns
  if (
    h.includes("product_name") ||
    h.includes("item_name") ||
    h === "product" ||
    h === "item" ||
    h === "name"
  )
    return "product_name"

  // Product code columns
  if (
    h.includes("product_code") ||
    h.includes("item_code") ||
    h === "code" ||
    h === "sku"
  )
    return "product_code"

  // Category columns
  if (h.includes("category") || h.includes("type") || h.includes("class"))
    return "category"

  // Quantity columns
  if (
    h.includes("quantity") ||
    h.includes("qty") ||
    h === "units" ||
    h === "sold"
  )
    return "quantity_sold"

  // Amount columns
  if (
    h.includes("amount") ||
    h.includes("revenue") ||
    h.includes("sales") ||
    h.includes("total") ||
    h.includes("price")
  )
    return "sales_amount"

  return h
}

/**
 * Parse a date string into a standardized YYYY-MM-DD format
 */
function parseDate(value: string | number): string | null {
  if (!value) return null

  // Handle Excel serial date numbers
  if (typeof value === "number") {
    const date = new Date((value - 25569) * 86400000)
    return date.toISOString().split("T")[0]
  }

  const str = String(value).trim()

  // Try ISO format (YYYY-MM-DD)
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str

  // Try MM/DD/YYYY
  const mdyMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (mdyMatch) {
    const [, m, d, y] = mdyMatch
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`
  }

  // Try DD/MM/YYYY
  const dmyMatch = str.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/)
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`
  }

  // Try generic Date parse
  const parsed = new Date(str)
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split("T")[0]
  }

  return null
}

/**
 * Map category string to valid database enum values
 */
function mapCategory(cat: string): string {
  const c = (cat || "").toLowerCase().trim()
  if (
    c.includes("prescription") ||
    c.includes("rx") ||
    c.includes("antibiotic") ||
    c.includes("antihypertensive") ||
    c.includes("antidiabetic")
  )
    return "prescription"
  if (c.includes("otc") || c.includes("over") || c.includes("analgesic"))
    return "otc"
  if (
    c.includes("supplement") ||
    c.includes("vitamin") ||
    c.includes("multivitamin")
  )
    return "supplements"
  return "generics"
}

/**
 * Parse raw Excel/CSV row data into validated ParsedSalesRow objects
 */
export function parseRows(
  rawRows: Record<string, unknown>[]
): ParseResult {
  const rows: ParsedSalesRow[] = []
  const errors: { row: number; message: string }[] = []

  if (rawRows.length === 0) {
    return { rows, errors: [{ row: 0, message: "File is empty" }], totalRows: 0 }
  }

  // Normalize headers from the first row's keys
  const originalHeaders = Object.keys(rawRows[0])
  const headerMap: Record<string, string> = {}
  originalHeaders.forEach((h) => {
    headerMap[h] = normalizeHeader(h)
  })

  rawRows.forEach((raw, index) => {
    const rowNum = index + 2 // Account for header row

    // Map original headers to normalized ones
    const row: Record<string, unknown> = {}
    for (const [original, normalized] of Object.entries(headerMap)) {
      row[normalized] = raw[original]
    }

    // Validate required fields
    const dateStr = parseDate(row.transaction_date as string | number)
    if (!dateStr) {
      errors.push({
        row: rowNum,
        message: `Invalid or missing date: "${row.transaction_date}"`,
      })
      return
    }

    const productName = String(row.product_name || row.product_code || "").trim()
    if (!productName) {
      errors.push({ row: rowNum, message: "Missing product name/code" })
      return
    }

    const quantity = Number(row.quantity_sold)
    if (isNaN(quantity) || quantity <= 0) {
      errors.push({
        row: rowNum,
        message: `Invalid quantity: "${row.quantity_sold}"`,
      })
      return
    }

    const amount = Number(row.sales_amount)
    if (isNaN(amount) || amount < 0) {
      errors.push({
        row: rowNum,
        message: `Invalid sales amount: "${row.sales_amount}"`,
      })
      return
    }

    rows.push({
      transaction_date: dateStr,
      branch: String(row.branch || "Main Branch").trim(),
      product_name: productName,
      product_code: String(
        row.product_code || `AUTO-${productName.substring(0, 10).toUpperCase().replace(/\s/g, "")}`
      ).trim(),
      category: mapCategory(String(row.category || "")),
      quantity_sold: quantity,
      sales_amount: amount,
    })
  })

  return { rows, errors, totalRows: rawRows.length }
}
