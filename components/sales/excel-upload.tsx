"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface ImportResult {
  success: boolean
  imported: number
  errors: { row: number; message: string }[]
  message: string
}

export function ExcelUpload({ onSuccess }: { onSuccess: () => void }) {
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleUpload() {
    if (!selectedFile) return

    setUploading(true)
    setResult(null)

    const formData = new FormData()
    formData.append("file", selectedFile)

    try {
      const res = await fetch("/api/sales/import", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      setResult(data)
      if (data.success) {
        onSuccess()
        setSelectedFile(null)
        if (fileInputRef.current) fileInputRef.current.value = ""
      }
    } catch {
      setResult({
        success: false,
        imported: 0,
        errors: [],
        message: "Network error. Please try again.",
      })
    } finally {
      setUploading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-card-foreground">Import Sales Data</CardTitle>
        <CardDescription>
          Upload an Excel (.xlsx) or CSV (.csv) file with sales transaction data.
          Expected columns: Transaction Date, Branch, Product Name, Product Code,
          Category, Quantity Sold, Sales Amount.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label
                htmlFor="file-upload"
                className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed border-border p-6 transition-colors hover:border-primary hover:bg-accent"
              >
                <FileSpreadsheet className="h-8 w-8 text-muted-foreground" />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-foreground">
                    {selectedFile ? selectedFile.name : "Choose a file to upload"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Supports .xlsx, .xls, and .csv files
                  </span>
                </div>
              </label>
              <input
                id="file-upload"
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="sr-only"
                onChange={(e) => {
                  setSelectedFile(e.target.files?.[0] || null)
                  setResult(null)
                }}
              />
            </div>
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
              className="shrink-0"
            >
              <Upload className="mr-2 h-4 w-4" />
              {uploading ? "Importing..." : "Import"}
            </Button>
          </div>

          {result && (
            <Alert variant={result.success ? "default" : "destructive"}>
              {result.success ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              <AlertTitle>{result.success ? "Import Complete" : "Import Failed"}</AlertTitle>
              <AlertDescription>
                {result.message}
                {result.errors.length > 0 && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm font-medium">
                      {result.errors.length} row error(s)
                    </summary>
                    <ul className="mt-1 list-inside list-disc text-xs">
                      {result.errors.slice(0, 10).map((err, i) => (
                        <li key={i}>
                          Row {err.row}: {err.message}
                        </li>
                      ))}
                      {result.errors.length > 10 && (
                        <li>...and {result.errors.length - 10} more</li>
                      )}
                    </ul>
                  </details>
                )}
              </AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
