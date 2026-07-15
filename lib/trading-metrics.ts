export type TradeResult = "win" | "loss" | "breakeven"

export function calcResult(trade: { profitLoss?: number | null; result?: string }): TradeResult {
  const pl = trade.profitLoss
  if (pl === undefined || pl === null) {
    if (trade.result === "win" || trade.result === "loss" || trade.result === "breakeven") {
      return trade.result
    }
    return "breakeven"
  }
  if (pl > 0) return "win"
  if (pl < 0) return "loss"
  return "breakeven"
}

export function getWinLossCounts(trades: { profitLoss?: number | null; result?: string }[]): {
  wins: number
  losses: number
  breakeven: number
} {
  let wins = 0
  let losses = 0
  let breakeven = 0
  for (const t of trades) {
    const r = calcResult(t)
    if (r === "win") wins++
    else if (r === "loss") losses++
    else breakeven++
  }
  return { wins, losses, breakeven }
}

export function calculateWinRate(wins: number, losses: number): number {
  const denominator = wins + losses
  return denominator > 0 ? (wins / denominator) * 100 : 0
}

export function calculateProfitFactor(trades: { profitLoss?: number | null }[]): number {
  let grossProfit = 0
  let grossLoss = 0
  for (const t of trades) {
    const pl = t.profitLoss || 0
    if (pl > 0) grossProfit += pl
    else if (pl < 0) grossLoss += Math.abs(pl)
  }
  if (grossLoss > 0) return Number((grossProfit / grossLoss).toFixed(2))
  return grossProfit > 0 ? Infinity : 0
}

export function calculateAvgWin(trades: { profitLoss?: number | null; result?: string }[]): number {
  const { wins } = getWinLossCounts(trades)
  if (wins === 0) return 0
  let total = 0
  let count = 0
  for (const t of trades) {
    if (calcResult(t) === "win") {
      total += t.profitLoss || 0
      count++
    }
  }
  return count > 0 ? Number((total / count).toFixed(2)) : 0
}

export function calculateAvgLoss(trades: { profitLoss?: number | null; result?: string }[]): number {
  const { losses } = getWinLossCounts(trades)
  if (losses === 0) return 0
  let total = 0
  let count = 0
  for (const t of trades) {
    if (calcResult(t) === "loss") {
      total += t.profitLoss || 0
      count++
    }
  }
  return count > 0 ? Number((Math.abs(total) / count).toFixed(2)) : 0
}

export function calculateNetR(trades: { profitLoss?: number | null }[]): number {
  return trades.reduce((s, t) => s + (t.profitLoss || 0), 0)
}

export function calculateAvgRR(trades: { riskToReward?: number | null }[]): number {
  const withRR = trades.filter(t => t.riskToReward && t.riskToReward > 0)
  if (withRR.length === 0) return 0
  return withRR.reduce((s, t) => s + (t.riskToReward || 0), 0) / withRR.length
}
