"use client"

import { Trade } from "@/context/dashboard-context"
import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, Minus, Sparkles, Target, Award, Globe, ArrowUpRight, ArrowDownRight, ArrowRight, Crosshair, Shield, Flag, CircleDot, BarChart2, Zap, Clock, Sparkle } from "lucide-react"
import { motion } from "framer-motion"

interface TradeShareCardProps {
  trade: Trade
  onClose?: () => void
  showClose?: boolean
}

const RESULT_STYLES = {
  win: {
    border: "border-emerald-500/30",
    glow: "bg-emerald-500/20",
    label: "PROFIT",
    icon: TrendingUp,
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/20",
    bgGlow: "radial-gradient(ellipse at center, rgba(0, 229, 168, 0.15) 0%, transparent 70%)",
    chartColor: "#00E5A8",
    solid: "#00E5A8",
  },
  loss: {
    border: "border-rose-500/25",
    glow: "bg-rose-500/15",
    label: "LOSS",
    icon: TrendingDown,
    badge: "bg-rose-500/15 text-rose-300 border-rose-500/20",
    bgGlow: "radial-gradient(ellipse at center, rgba(251, 113, 133, 0.1) 0%, transparent 70%)",
    chartColor: "#FB7185",
    solid: "#FB7185",
  },
  breakeven: {
    border: "border-slate-500/25",
    glow: "bg-slate-500/15",
    label: "BREAKEVEN",
    icon: Minus,
    badge: "bg-slate-500/15 text-slate-300 border-slate-500/20",
    bgGlow: "radial-gradient(ellipse at center, rgba(148, 163, 184, 0.1) 0%, transparent 70%)",
    chartColor: "#94A3B8",
    solid: "#94A3B8",
  },
} as const

type ResultKey = keyof typeof RESULT_STYLES

function getResultKey(trade: Trade): ResultKey {
  if (trade.result === "win" || trade.result === "loss" || trade.result === "breakeven") {
    return trade.result
  }
  const pl = trade.profitLoss ?? 0
  if (pl > 0) return "win"
  if (pl < 0) return "loss"
  return "breakeven"
}

function formatPrice(price: number | undefined): string {
  if (price === undefined || price === null || isNaN(price)) return "—"
  return price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 5 })
}

function formatPL(pl: number | undefined): string {
  if (pl === undefined || pl === null || isNaN(pl)) return "—"
  const sign = pl > 0 ? "+" : ""
  return `${sign}$${pl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function formatRR(rr: number | undefined): string {
  if (rr === undefined || rr === null || isNaN(rr)) return "—"
  return `${rr.toFixed(2)}R`
}

function getDirectionIcon(direction?: string) {
  if (direction === "buy") return ArrowUpRight
  if (direction === "sell") return ArrowDownRight
  return ArrowRight
}

function getDirectionLabel(direction?: string) {
  if (direction === "buy") return "LONG"
  if (direction === "sell") return "SHORT"
  return "FLAT"
}

const quotes = [
  { text: "Discipline today.", highlight: "Freedom tomorrow." },
  { text: "Process over", highlight: "outcome" },
  { text: "Small losses.", highlight: "Large wins." },
  { text: "Trade the plan.", highlight: "Not the emotion." },
  { text: "Consistency compounds.", highlight: "Always." },
  { text: "Risk defined.", highlight: "Reward earned." },
  { text: "Patience pays.", highlight: "Impulse costs." },
  { text: "Edge applied.", highlight: "Discipline rewarded." },
]

function getRandomQuote(trade: Trade) {
  const idSeed = trade.id?.split("").reduce((a, c) => a + c.charCodeAt(0), 0) || 0
  const timeSeed = trade.entryTime ? new Date(trade.entryTime).getTime() : 0
  const seed = idSeed + timeSeed
  return quotes[seed % quotes.length]
}

const PriceLevel = ({
  label,
  value,
  icon: Icon,
  color = "default",
  highlight = false,
}: {
  label: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  color?: "default" | "emerald" | "rose" | "amber"
  highlight?: boolean
}) => {
  const colorStyles = {
    default: "text-white/60 border-white/10 bg-white/[0.02]",
    emerald: "text-emerald-300 border-emerald-500/25 bg-emerald-500/8",
    rose: "text-rose-300 border-rose-500/25 bg-rose-500/8",
    amber: "text-amber-300 border-amber-500/25 bg-amber-500/8",
  }

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center gap-1.5 px-3 py-4",
        "rounded-2xl border backdrop-blur-xl transition-all",
        colorStyles[color],
        highlight && "ring-1 ring-emerald-500/40 shadow-[0_0_20px_rgba(0,229,168,0.15)]"
      )}
    >
      <div className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-widest text-white/40">
        <Icon className="w-3.5 h-3.5" />
        <span>{label}</span>
      </div>
      <span className="font-mono text-base font-semibold tracking-tight tabular-nums">{value}</span>
    </div>
  )
}

const MetadataItem = ({
  icon: Icon,
  label,
  value,
  color = "default",
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  color?: "default" | "emerald" | "amber"
}) => {
  const colorStyles = {
    default: "text-white/70",
    emerald: "text-emerald-300",
    amber: "text-amber-300",
  }

  return (
    <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-white/5 bg-white/[0.02]">
      <div className="w-8 h-8 shrink-0 rounded-lg flex items-center justify-center bg-white/[0.03] border border-white/5">
        <Icon className="w-4 h-4 text-white/50" />
      </div>
      <div className="flex flex-col min-w-0">
        <span className="text-[9px] font-semibold uppercase tracking-widest text-white/30">{label}</span>
        <span className="font-mono text-sm font-medium truncate tabular-nums" style={{ color: colorStyles[color] }}>
          {value}
        </span>
      </div>
    </div>
  )
}

const ConfluencePill = ({ text }: { text: string }) => (
  <span className="px-3 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-white/10 bg-white/[0.03] text-white/60 hover:text-white/80 hover:border-white/20 transition-all whitespace-nowrap">
    {text}
  </span>
)

const BackgroundChart = ({ style }: { style: typeof RESULT_STYLES.win }) => (
  <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
    <div className="absolute inset-0" style={{ background: style.bgGlow }} />
    <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 480 720">
      <defs>
        <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={style.chartColor} stopOpacity="0.15" />
          <stop offset="100%" stopColor={style.chartColor} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={style.chartColor} stopOpacity="0.3" />
          <stop offset="50%" stopColor={style.chartColor} stopOpacity="0.6" />
          <stop offset="100%" stopColor={style.chartColor} stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="480" height="340" fill="url(#chartGradient)" />
      <path
        d="M20,240 Q120,200 220,220 T340,170 T460,140"
        stroke="url(#lineGradient)"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#05070B]" />
  </div>
)

export function TradeShareCard({ trade, onClose, showClose = false }: TradeShareCardProps) {
  const resultKey = getResultKey(trade)
  const style = RESULT_STYLES[resultKey]
  const ResultIcon = style.icon
  const DirectionIcon = getDirectionIcon(trade.direction)
  const isWin = resultKey === "win"
  const isLoss = resultKey === "loss"
  const quote = getRandomQuote(trade)

  return (
    <motion.div
      id="trade-share-card"
      initial={{ opacity: 0, scale: 0.98, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
      className={cn(
        "relative w-[480px] h-[720px] rounded-3xl overflow-hidden",
        "bg-[#05070B] border",
        style.border,
        "shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6),0_0_100px_-20px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.03)]",
        "font-sans antialiased flex flex-col"
      )}
      style={{ fontFamily: "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}
    >
      <BackgroundChart style={style} />
      <div className="absolute inset-0 -z-10 opacity-30 blur-3xl" style={{ background: style.glow }} />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-0.5 rounded-full" style={{ background: style.solid }} />

      {showClose && onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/5 transition-all flex items-center justify-center"
          aria-label="Close"
        >
          <svg className="w-4 h-4 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}

      <div className="relative z-10 flex flex-col h-full p-6">
        {/* Header */}
        <div className="flex items-center justify-between h-12 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl relative overflow-hidden shrink-0">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-teal-600" />
              <span className="absolute inset-0 flex items-center justify-center text-[11px] font-black text-slate-950 tracking-tight">
                YAFI
              </span>
            </div>
            <div>
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest leading-tight">Trading Journal</p>
              <p className="text-[11px] text-white/20 leading-tight">Confidence in Discipline</p>
            </div>
          </div>

          <div className={cn(
            "flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider border",
            style.badge
          )}>
            <ResultIcon className="w-3.5 h-3.5" />
            <span>{style.label}</span>
          </div>
        </div>

        {/* Symbol + direction */}
        <div className="flex flex-col items-center justify-center shrink-0 mt-1">
          <div className="flex items-baseline justify-center gap-2 mb-2">
            <DirectionIcon className="w-5 h-5 text-white/60" />
            <span className="text-5xl font-black text-white tracking-tighter leading-none letter-spacing-[-0.03em]">{trade.symbol}</span>
          </div>
          <div className="flex items-center justify-center gap-2.5">
            <span className={cn(
              "px-3.5 py-1.5 rounded-full font-medium text-[10px] uppercase tracking-widest border",
              isWin ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" :
              isLoss ? "bg-rose-500/10 border-rose-500/20 text-rose-300" :
              "bg-amber-500/10 border-amber-500/20 text-amber-300"
            )}>
              {getDirectionLabel(trade.direction)}
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-white/5 text-[10px] font-mono text-white/40 tracking-wider">
              {trade.market?.toUpperCase() || "—"}
            </span>
          </div>
        </div>

        {/* P&L */}
        <div className="flex flex-col items-center justify-center shrink-0 relative">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-64 h-64 rounded-full blur-3xl opacity-20" style={{ backgroundColor: style.solid }} />
          </div>
          <p className="relative text-[10px] font-bold text-white/30 uppercase tracking-widest mb-1">Net P&L</p>
          <p
            className="relative text-6xl font-black font-mono tracking-tight leading-none"
            style={{ color: style.solid, textShadow: `0 0 60px ${style.solid}50, 0 0 120px ${style.solid}20` }}
          >
            {formatPL(trade.profitLoss)}
          </p>
          <p className="relative mt-2 text-lg font-bold font-mono tracking-tight" style={{ color: style.solid }}>
            {formatRR(trade.riskToReward)}
          </p>
        </div>

        {/* Price levels */}
        <div className="shrink-0 mt-3">
          <div className="grid grid-cols-4 gap-2">
            <PriceLevel label="Entry" value={formatPrice(trade.entryPrice)} icon={Crosshair} />
            <PriceLevel label="Stop" value={formatPrice(trade.stopLoss)} icon={Shield} color="rose" />
            <PriceLevel label="Target" value={formatPrice(trade.takeProfit)} icon={Flag} color="amber" />
            <PriceLevel
              label="Exit"
              value={trade.exitPrice ? formatPrice(trade.exitPrice) : "—"}
              icon={CircleDot}
              color={trade.exitPrice ? "emerald" : "default"}
              highlight={!!trade.exitPrice}
            />
          </div>
        </div>

        {/* Metadata */}
        <div className="shrink-0 mt-3 rounded-2xl border border-white/5 bg-white/[0.02] p-3">
          <div className="grid grid-cols-2 gap-2">
            <MetadataItem icon={Globe} label="Session" value={trade.session || "—"} />
            <MetadataItem icon={Zap} label="Model" value={trade.executionModel || trade.direction?.toUpperCase() || "MARKET"} />
            <MetadataItem
              icon={Clock}
              label="Date"
              value={trade.entryTime ? new Date(trade.entryTime).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "—"}
            />
            <MetadataItem icon={BarChart2} label="R:R" value={formatRR(trade.riskToReward)} color="amber" />
          </div>
          {trade.strategy && (
            <div className="mt-2">
              <MetadataItem icon={Target} label="Strategy" value={trade.strategy} color="emerald" />
            </div>
          )}
        </div>

        {/* Confluences */}
        {trade.confluences && trade.confluences.length > 0 && (
          <div className="mt-3 max-h-[52px] overflow-y-auto flex flex-wrap justify-center gap-1.5 content-start">
            {trade.confluences.map((c, i) => (
              <ConfluencePill key={i} text={c} />
            ))}
          </div>
        )}

        <div className="flex-1 min-h-2" />

        {/* Footer */}
        <div className="shrink-0 pt-4 border-t border-white/5">
          <div className="rounded-2xl bg-white/[0.02] border border-white/5 p-4 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
            <div className="flex flex-col items-center gap-2">
              <p className="text-white/30 text-sm font-medium leading-relaxed">
                {quote.text}
                <span className="font-black text-white ml-1">{quote.highlight}</span>
              </p>
              <div className="flex items-center gap-3 pt-1">
                <div className="w-16 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <div className="w-8 h-8 rounded-full flex items-center justify-center bg-white/[0.03] border border-white/5">
                  <Sparkle className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="w-16 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </div>
              <p className="text-[10px] text-white/20 font-mono tracking-widest uppercase">Generated with YAFI</p>
            </div>
          </div>
          <div className="flex items-center justify-between mt-3 text-[10px] text-white/20 font-mono">
            <span>Instagram @yafi.trade</span>
            <span>yafi.trade</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 right-6 w-16 h-16 opacity-5 pointer-events-none">
        <Sparkles className="w-full h-full text-emerald-400" />
      </div>
      <div className="absolute top-6 left-6 w-14 h-14 opacity-5 pointer-events-none">
        <Award className="w-full h-full text-amber-400" />
      </div>
    </motion.div>
  )
}