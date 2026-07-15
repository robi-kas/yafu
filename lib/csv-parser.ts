import { Trade, TradeMarket, TradeDirection, TradeResult } from "@/context/dashboard-context"

export interface CSVRow {
  [key: string]: string
}

export interface ImportMapping {
  symbol: string
  direction: string
  entryPrice: string
  exitPrice: string
  stopLoss: string
  takeProfit: string
  positionSize: string
  entryTime: string
  exitTime: string
  strategy: string
  profitLoss: string
  result: string
  notes: string
}

export function parseCSV(csv: string): CSVRow[] {
  const lines = csv.split("\n").filter(line => line.trim())
  if (lines.length < 2) return []

  const headers = lines[0].split(",").map(h => h.trim())
  const rows: CSVRow[] = []

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map(v => v.trim())
    const row: CSVRow = {}

    headers.forEach((header, index) => {
      row[header] = values[index] || ""
    })

    if (Object.values(row).some(v => v)) {
      rows.push(row)
    }
  }

  return rows
}

export function detectHeaders(rows: CSVRow[]): Partial<ImportMapping> {
  if (rows.length === 0) return {}

  const firstRow = rows[0]
  const headers = Object.keys(firstRow)

  const mapping: Partial<ImportMapping> = {}

  // Helper function to find matching header
  const findHeader = (patterns: string[]): string => {
    return headers.find(h => patterns.some(p => h.toLowerCase().includes(p.toLowerCase()))) || ""
  }

  mapping.symbol = findHeader(["symbol", "pair", "ticker", "asset"])
  mapping.direction = findHeader(["direction", "side", "type", "long/short"])
  mapping.entryPrice = findHeader(["entry", "entry_price", "open", "open_price"])
  mapping.exitPrice = findHeader(["exit", "exit_price", "close", "close_price"])
  mapping.stopLoss = findHeader(["stoploss", "stop_loss", "sl"])
  mapping.takeProfit = findHeader(["takeprofit", "take_profit", "tp"])
  mapping.positionSize = findHeader(["size", "position_size", "quantity", "qty"])
  mapping.entryTime = findHeader(["entry_time", "entry_date", "open_time", "date"])
  mapping.exitTime = findHeader(["exit_time", "exit_date", "close_time"])
  mapping.strategy = findHeader(["strategy", "system", "method"])
  mapping.profitLoss = findHeader(["pnl", "profit", "loss", "p&l", "profit_loss"])
  mapping.result = findHeader(["result", "outcome", "win"])
  mapping.notes = findHeader(["notes", "comment", "remarks"])

  return mapping
}

export function convertRowToTrade(
  row: CSVRow,
  mapping: ImportMapping,
  index: number
): Omit<Trade, "id"> | null {
  try {
    const symbol = row[mapping.symbol]?.toUpperCase() || `TRADE_${index}`
    const entryPriceStr = row[mapping.entryPrice]
    const exitPriceStr = row[mapping.exitPrice]

    const entryPrice = parseFloat(entryPriceStr)
    const exitPrice = exitPriceStr ? parseFloat(exitPriceStr) : undefined
    const stopLoss = mapping.stopLoss ? parseFloat(row[mapping.stopLoss]) : 0
    const takeProfit = mapping.takeProfit ? parseFloat(row[mapping.takeProfit]) : 0
    const positionSize = parseFloat(row[mapping.positionSize] || "1")

    if (isNaN(entryPrice) || isNaN(positionSize)) {
      return null
    }

    // Parse direction
    let direction: TradeDirection = "buy"
    const directionStr = row[mapping.direction]?.toLowerCase() || ""
    if (directionStr.includes("sell") || directionStr.includes("short")) {
      direction = "sell"
    }

    // Determine market
    let market: TradeMarket = "forex"
    const symbolStr = symbol.toLowerCase()
    if (symbolStr.includes("btc") || symbolStr.includes("eth")) {
      market = "crypto"
    } else if (symbolStr.includes("^")) {
      market = "indices"
    } else if (!symbolStr.includes("usd")) {
      market = "stocks"
    }

    // Parse entry time
    let entryTime = new Date()
    if (mapping.entryTime && row[mapping.entryTime]) {
      const parsed = parseDate(row[mapping.entryTime])
      if (parsed) entryTime = parsed
    }

    // Parse exit time
    let exitTime: Date | undefined
    if (mapping.exitTime && row[mapping.exitTime]) {
      const parsed = parseDate(row[mapping.exitTime])
      if (parsed) exitTime = parsed
    }

    // Calculate profit/loss if not provided
    let profitLoss: number | undefined
    if (mapping.profitLoss && row[mapping.profitLoss]) {
      profitLoss = parseFloat(row[mapping.profitLoss])
    } else if (exitPrice !== undefined) {
      const pips = direction === "buy" ? (exitPrice - entryPrice) * positionSize : (entryPrice - exitPrice) * positionSize
      profitLoss = pips
    }

    // Determine result
    let result: TradeResult | undefined
    if (mapping.result && row[mapping.result]) {
      const resultStr = row[mapping.result]?.toLowerCase() || ""
      if (resultStr.includes("win") || resultStr.includes("1")) {
        result = "win"
      } else if (resultStr.includes("loss") || resultStr.includes("0")) {
        result = "loss"
      } else {
        result = "breakeven"
      }
    } else if (profitLoss !== undefined) {
      result = profitLoss > 0 ? "win" : profitLoss < 0 ? "loss" : "breakeven"
    }

    // Calculate RR
    let riskToReward: number | undefined
    if (stopLoss > 0 && takeProfit > 0) {
      const risk = Math.abs(entryPrice - stopLoss)
      const reward = Math.abs(takeProfit - entryPrice)
      if (risk > 0) {
        riskToReward = reward / risk
      }
    }

    return {
      symbol,
      market,
      direction,
      entryPrice,
      exitPrice,
      stopLoss,
      takeProfit,
      positionSize,
      strategy: row[mapping.strategy] || "Imported",
      entryTime,
      exitTime,
      emotionalState: "",
      notes: row[mapping.notes] || "",
      tags: ["imported"],
      profitLoss,
      result,
      riskToReward,
    }
  } catch (error) {
    console.error("[v0] Error converting row to trade:", error)
    return null
  }
}

export function parseDate(dateStr: string): Date | null {
  if (!dateStr) return null

  // Try various date formats
  const formats = [
    // ISO format
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/,
    // YYYY-MM-DD HH:MM:SS
    /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})/,
    // YYYY/MM/DD HH:MM:SS
    /^(\d{4})\/(\d{2})\/(\d{2})\s+(\d{2}):(\d{2}):(\d{2})/,
    // MM/DD/YYYY HH:MM:SS
    /^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2}):(\d{2})/,
    // YYYY-MM-DD
    /^(\d{4})-(\d{2})-(\d{2})/,
  ]

  for (const format of formats) {
    const match = dateStr.match(format)
    if (match) {
      try {
        return new Date(dateStr)
      } catch {
        continue
      }
    }
  }

  // Fallback: try native parsing
  const parsed = new Date(dateStr)
  if (!isNaN(parsed.getTime())) {
    return parsed
  }

  return null
}

export function validateCSVData(rows: CSVRow[], mapping: ImportMapping): string[] {
  const errors: string[] = []

  if (!mapping.symbol) {
    errors.push("Symbol column not found or mapped")
  }
  if (!mapping.entryPrice) {
    errors.push("Entry Price column not found or mapped")
  }
  if (!mapping.positionSize) {
    errors.push("Position Size column not found or mapped")
  }

  return errors
}
