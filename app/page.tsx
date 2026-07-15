import Link from "next/link"
import { Brain, BarChart3, BookOpen, Target, Upload, TrendingUp, ArrowRight } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 h-16">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center bg-lime">
              <span className="text-background font-mono text-sm font-bold">Y</span>
            </div>
            <span className="text-lg font-semibold tracking-tight">YAFI</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/auth/login"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/auth/signup"
              className="px-4 py-2 bg-lime text-background text-sm font-semibold hover:bg-lime/90 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-muted/30 text-xs text-muted-foreground mb-6">
            <TrendingUp className="w-3 h-3 text-lime" />
            Built for ICT traders
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Journal Trades.{" "}
            <span className="text-lime">Analyze Results.</span>
            <br />
            Master Discipline.
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            The trading journal built for serious ICT traders. Log trades with granular ICT concepts,
            analyze performance across every dimension, and track your discipline.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/auth/signup"
              className="px-6 py-3 bg-lime text-background font-semibold hover:bg-lime/90 transition-colors inline-flex items-center gap-2"
            >
              Start Journaling <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/auth/login"
              className="px-6 py-3 border border-border text-sm font-medium hover:bg-surface-hover transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Everything you need to grow</h2>
            <p className="text-muted-foreground">Purpose-built for ICT methodology traders</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: BookOpen,
                title: "ICT Trade Journal",
                desc: "Log trades with Order Blocks, FVGs, MSS, Liquidity Sweeps, Breaker Blocks, and every ICT concept.",
              },
              {
                icon: BarChart3,
                title: "Deep Analytics",
                desc: "Analyze by session, kill zone, HTF bias, entry model, R-multiples, emotions, and mistakes.",
              },
              {
                icon: Brain,
                title: "Discipline Tracking",
                desc: "Score daily rules compliance, track emotional states, and identify patterns in your mistakes.",
              },
              {
                icon: Target,
                title: "Strategy Management",
                desc: "Define, test, and compare your ICT strategies with detailed performance metrics.",
              },
              {
                icon: Upload,
                title: "Bulk Import",
                desc: "Import trades from MT4/MT5 HTML statements or CSV files with auto-detection.",
              },
              {
                icon: TrendingUp,
                title: "Performance Visuals",
                desc: "Equity curves, calendar heatmaps, R-distribution histograms, and drawdown analysis.",
              },
            ].map((f) => (
              <div key={f.title} className="p-6 border border-border bg-card rounded-lg">
                <f.icon className="w-8 h-8 text-lime mb-4" />
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-muted-foreground">
          <span>YAFI — Trading Journal & Performance Analytics</span>
          <span>Confidence in Discipline</span>
        </div>
      </footer>
    </div>
  )
}
