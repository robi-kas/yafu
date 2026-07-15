"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { useDashboard, Trade } from "@/context/dashboard-context"
import { getWinLossCounts, calculateWinRate } from "@/lib/trading-metrics"
import { useUser } from "@/lib/use-user"
import { createClient } from "@/lib/supabase/client"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import {
    Download,
    Database,
    Settings as SettingsIcon,
    User,
    Palette,
    LogOut,
    Check,
    X,
    Upload,
    FileDown,
    AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"

function AccountInfoSection() {
    const { user, loading } = useUser()
    const [editing, setEditing] = useState(false)
    const [role, setRole] = useState((user?.user_metadata?.role as string) ?? "Forex Trader")
    const [saving, setSaving] = useState(false)

    React.useEffect(() => {
        if (!editing) {
            setRole((user?.user_metadata?.role as string) ?? "Forex Trader")
        }
    }, [user, editing])

    const handleSave = async () => {
        setSaving(true)
        const supabase = createClient()
        const { error } = await supabase.auth.updateUser({
            data: { role },
        })
        if (!error) {
            setEditing(false)
        }
        setSaving(false)
    }

    return (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-border bg-muted/30">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                        <User className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                        <h2 className="text-base font-semibold">Account Information</h2>
                        <p className="text-xs text-muted-foreground mt-0.5">Manage your personal details and broker connections</p>
                    </div>
                </div>
            </div>
            <div className="p-0">
                <div className="flex items-center justify-between p-4 px-6 border-b border-border">
                    <span className="text-sm font-medium">Email</span>
                    <span className="text-sm text-muted-foreground font-mono">{user?.email ?? "—"}</span>
                </div>
                <div className="flex items-center justify-between p-4 px-6">
                    <span className="text-sm font-medium">Role</span>
                    {editing ? (
                        <div className="flex items-center gap-2">
                            <input
                                className="bg-background border border-border rounded px-2 py-1 text-sm font-mono text-right"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                autoFocus
                            />
                            <button onClick={handleSave} disabled={saving} className="p-1 hover:text-lime transition-colors">
                                <Check className="w-4 h-4" />
                            </button>
                            <button onClick={() => { setEditing(false); setRole((user?.user_metadata?.role as string) ?? "Forex Trader") }} className="p-1 hover:text-red-400 transition-colors">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <button onClick={() => setEditing(true)} className="text-sm text-muted-foreground font-mono hover:text-foreground transition-colors">
                            {role}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}

export default function SettingsPage() {
    const router = useRouter()
    const { trades, accounts, strategies, addTrade, addAccount, addStrategy, addNotification } = useDashboard()
    const [importing, setImporting] = useState(false)
    const [importMsg, setImportMsg] = useState<string | null>(null)
    const fileInputRef = React.useRef<HTMLInputElement>(null)

    const handleExportPDF = () => {
        const doc = new jsPDF()
        const { wins, losses } = getWinLossCounts(trades)
        const stats = {
            totalTrades: trades.length,
            wins,
            losses,
            totalPL: trades.reduce((sum, t) => sum + (t.profitLoss || 0), 0)
        }
        const winRate = calculateWinRate(wins, losses).toFixed(1)

        let yPos = 0

        // Top Header Strip (Dark Mode Style)
        doc.setFillColor(15, 23, 42) // Slate-900
        doc.rect(0, 0, 210, 45, 'F')

        doc.setFontSize(28)
        doc.setTextColor(255, 255, 255)
        doc.setFont("helvetica", "bold")
        doc.text("YAFU Journal", 15, 25)

        doc.setFontSize(10)
        doc.setTextColor(16, 185, 129) // Emerald-500
        doc.text("TRADING REPORT", 15, 32)

        // Summary Stats in Header
        doc.setTextColor(255, 255, 255)
        doc.setFontSize(9)
        doc.text("TOTAL P&L", 140, 18)
        doc.setFontSize(14)
        const plColor = stats.totalPL >= 0 ? [16, 185, 129] : [239, 68, 68]
        doc.setTextColor(plColor[0], plColor[1], plColor[2])
        doc.text(`$${stats.totalPL.toLocaleString()}`, 140, 25)

        doc.setTextColor(255, 255, 255)
        doc.setFontSize(9)
        doc.text("WIN RATE", 175, 18)
        doc.setFontSize(14)
        doc.text(`${winRate}%`, 175, 25)

        yPos = 55
        doc.setTextColor(100, 116, 139) // Slate-500
        doc.setFontSize(8)
        doc.setFont("helvetica", "normal")
        doc.text(`Generated: ${new Date().toLocaleString()}`, 15, yPos)
        yPos += 15

        trades.forEach((t: Trade) => {
            const wrappedNotes = t.notes ? doc.splitTextToSize(t.notes, 160) : ["No notes recorded."]
            const noteLines = wrappedNotes.length
            const imageCount = t.screenshots?.length || 0

            const baseCardHeight = 40
            const notesSectionHeight = Math.max(10, noteLines * 4.5)
            const totalSectionHeight = baseCardHeight + notesSectionHeight + (imageCount > 0 ? imageCount * 65 : 0) + 15

            if (yPos + totalSectionHeight > 280) {
                doc.addPage()
                yPos = 20
            }

            doc.setFillColor(248, 250, 252)
            doc.setDrawColor(226, 232, 240)
            doc.roundedRect(14, yPos, 182, baseCardHeight + notesSectionHeight + 5, 2, 2, 'FD')

            const resultColor = t.direction === 'buy' ? [16, 185, 129] : t.direction === 'sell' ? [239, 68, 68] : [100, 116, 139]
            doc.setFillColor(resultColor[0], resultColor[1], resultColor[2])
            doc.rect(14, yPos, 2, baseCardHeight + notesSectionHeight + 5, 'F')

            let contentY = yPos + 8

            doc.setFontSize(12)
            doc.setFont("helvetica", "bold")
            doc.setTextColor(30, 41, 59)
            doc.text(`${t.symbol} ${t.direction.toUpperCase()}`, 22, contentY)

            doc.setFontSize(9)
            doc.setTextColor(resultColor[0], resultColor[1], resultColor[2])
            doc.text(t.direction?.toUpperCase() || "OPEN", 175, contentY, { align: 'right' })

            contentY += 8
            doc.setDrawColor(226, 232, 240)
            doc.line(22, contentY - 3, 185, contentY - 3)

            doc.setFontSize(8)
            doc.setTextColor(100, 116, 139)
            doc.setFont("helvetica", "bold")
            doc.text("BASICS", 22, contentY); doc.text("LEVELS", 75, contentY); doc.text("TIMING", 130, contentY)
            contentY += 5

            doc.setFont("helvetica", "normal")
            doc.setTextColor(71, 85, 105)
            doc.text(`Market: ${t.market}`, 22, contentY);
            doc.text(`Entry: ${t.entryPrice.toLocaleString()}`, 75, contentY);
            doc.text(`Entered: ${new Date(t.entryTime).toLocaleDateString()}`, 130, contentY)
            contentY += 4
            doc.text(`Size: ${t.lotSize ?? 0}`, 22, contentY);
            doc.text(`SL: ${t.stopLoss.toLocaleString()}`, 75, contentY);
            doc.text(`Time: ${new Date(t.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`, 130, contentY)
            contentY += 4
            doc.text(`Strategy: ${t.strategy}`, 22, contentY);
            doc.text(`TP: ${t.takeProfit.toLocaleString()}`, 75, contentY)
            contentY += 10

            doc.setFillColor(resultColor[0], resultColor[1], resultColor[2])
            doc.rect(22, contentY - 4, 163, notesSectionHeight + 6, 'F')
            doc.setFont("helvetica", "bold")
            doc.setTextColor(255, 255, 255)
            doc.text(`P/L: $${(t.profitLoss || 0).toLocaleString()}`, 26, contentY + 1)
            doc.setTextColor(255, 255, 255)
            doc.setFont("helvetica", "normal")
            doc.text(wrappedNotes, 75, contentY + 1)

            yPos += baseCardHeight + notesSectionHeight + 10

            if (t.screenshots && t.screenshots.length > 0) {
                t.screenshots.forEach((imgBase64) => {
                    if (yPos > 220) { doc.addPage(); yPos = 20; }
                    try {
                        if (imgBase64.startsWith('data:image')) {
                            doc.addImage(imgBase64, 'JPEG', 22, yPos, 163, 60)
                            yPos += 65
                        }
                    } catch (e) { console.error("Could not add image to PDF", e) }
                })
            }
            yPos += 10
        })

        doc.setFont("helvetica", "normal")
        doc.setFontSize(8)
        doc.setTextColor(148, 163, 184)
        doc.text("YAFU Journal - Confidence in Discipline", 105, 285, { align: 'center' })

        doc.save(`yafu_journal_${new Date().toISOString().split('T')[0]}.pdf`)
    }

    const handleExportAll = () => {
        const totalImages = trades.reduce((sum, t) => sum + (t.screenshots?.length || 0), 0)
        const exportData = {
            version: 1,
            exportedAt: new Date().toISOString(),
            trades,
            accounts,
            strategies,
        }
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `yafu_backup_${new Date().toISOString().split('T')[0]}.json`
        a.click()
        URL.revokeObjectURL(url)
        addNotification?.({ title: "Export Complete", message: `Exported ${trades.length} trades (${totalImages} screenshots), ${accounts.length} accounts, ${strategies.length} strategies`, type: "success" })
    }

    const countImages = (data: any) => {
        if (!Array.isArray(data.trades)) return 0
        return data.trades.reduce((sum: number, t: any) => sum + (Array.isArray(t.screenshots) ? t.screenshots.length : 0), 0)
    }

    const handleImportAll = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setImporting(true)
        setImportMsg(null)

        try {
            const text = await file.text()
            const data = JSON.parse(text)

            if (!data || typeof data !== "object") {
                throw new Error("Invalid file format")
            }

            const imageCount = countImages(data)

            let imported = { trades: 0, accounts: 0, strategies: 0 }

            // Import strategies first (trades may reference them by name)
            if (Array.isArray(data.strategies)) {
                for (const s of data.strategies) {
                    try {
                        await addStrategy({
                            name: s.name,
                            description: s.description || "",
                            rules: s.rules || "",
                            markets: s.markets || [],
                            riskPerTrade: s.riskPerTrade,
                            trades: 0,
                            winRate: 0,
                            avgWin: 0,
                            avgLoss: 0,
                        })
                        imported.strategies++
                    } catch (err) {
                        // Skip duplicates or errors
                    }
                }
            }

            // Import accounts
            if (Array.isArray(data.accounts)) {
                for (const a of data.accounts) {
                    try {
                        await addAccount({
                            name: a.name,
                            broker: a.broker || "",
                            balance: a.balance || 0,
                            currency: a.currency || "USD",
                            isLive: a.isLive ?? false,
                            type: a.type || "demo",
                        })
                        imported.accounts++
                    } catch (err) {
                        // Skip duplicates or errors
                    }
                }
            }

            // Import trades with screenshots
            if (Array.isArray(data.trades)) {
                for (const t of data.trades) {
                    try {
                        const { id, createdAt, ...tradeData } = t
                        await addTrade(tradeData)
                        imported.trades++
                    } catch (err) {
                        // Skip duplicates or errors
                    }
                }
            }

            const msg = `Imported ${imported.trades} trades (${imageCount} screenshots), ${imported.accounts} accounts, ${imported.strategies} strategies`
            setImportMsg(msg)
            addNotification?.({ title: "Import Complete", message: msg, type: "success" })
        } catch (err: any) {
            setImportMsg(`Import failed: ${err.message}`)
            addNotification?.({ title: "Import Failed", message: err.message, type: "error" })
        } finally {
            setImporting(false)
            if (fileInputRef.current) fileInputRef.current.value = ""
        }
    }

    return (
        <DashboardLayout>
            <div className="p-8 max-w-4xl mx-auto">
                <div className="mb-10">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                            <SettingsIcon className="w-4 h-4 text-emerald-400" />
                        </div>
                        <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                            Account Settings
                        </span>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                    <p className="text-muted-foreground mt-1.5 text-sm">
                        Manage your profile and trading preferences
                    </p>
                </div>

                <div className="space-y-8">
                    <AccountInfoSection />

                    {/* Preferences */}
                    <div className="bg-card border border-border rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-border bg-muted/30">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                                    <Palette className="w-4 h-4 text-emerald-400" />
                                </div>
                                <div>
                                    <h2 className="text-base font-semibold">Preferences</h2>
                                    <p className="text-xs text-muted-foreground mt-0.5">Customize your trading experience</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-0">
                            <div className="flex items-center justify-between p-4 px-6 border-b border-border">
                                <span className="text-sm font-medium">Theme</span>
                                <span className="text-sm text-muted-foreground font-mono">Dark</span>
                            </div>
                            <div className="flex items-center justify-between p-4 px-6 border-b border-border">
                                <span className="text-sm font-medium">Trade Notifications</span>
                                <span className="text-sm text-muted-foreground font-mono">Enabled</span>
                            </div>
                            <div className="flex items-center justify-between p-4 px-6">
                                <span className="text-sm font-medium">Daily Summary</span>
                                <span className="text-sm text-muted-foreground font-mono">Enabled</span>
                            </div>
                        </div>
                    </div>

                    {/* Sign Out */}
                    <div className="bg-card border border-border rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-border bg-muted/30">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                                    <LogOut className="w-4 h-4 text-red-400" />
                                </div>
                                <div>
                                    <h2 className="text-base font-semibold">Account</h2>
                                    <p className="text-xs text-muted-foreground mt-0.5">Sign out of your account</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-6">
                            <Button
                                variant="destructive"
                                className="w-full gap-2"
                                onClick={async () => {
                                    const supabase = createClient()
                                    await supabase.auth.signOut()
                                    router.push("/")
                                    router.refresh()
                                }}
                            >
                                <LogOut className="w-4 h-4" />
                                Sign Out
                            </Button>
                        </div>
                    </div>

                    {/* Data & Export Section */}
                    <div className="bg-card border border-border rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-border bg-muted/30">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                                    <Database className="w-4 h-4 text-emerald-400" />
                                </div>
                                <div>
                                    <h2 className="text-base font-semibold">Data & Export</h2>
                                    <p className="text-xs text-muted-foreground mt-0.5">Manage your trading data, back it up, and generate reports</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="flex items-center justify-between p-4 bg-background border border-border rounded-xl">
                                <div className="min-w-0">
                                    <h3 className="text-sm font-medium">Export Trading Journal</h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">High-quality PDF report with trade details & screenshots</p>
                                    <p className="text-[10px] text-muted-foreground/60 mt-1 font-mono">{trades.length} trades · {trades.reduce((s, t) => s + (t.screenshots?.length || 0), 0)} images</p>
                                </div>
                                <Button onClick={handleExportPDF} className="gap-2 shrink-0">
                                    <Download className="w-4 h-4" />
                                    Export PDF
                                </Button>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-background border border-border rounded-xl">
                                <div className="min-w-0">
                                    <h3 className="text-sm font-medium flex items-center gap-2">
                                        <FileDown className="w-4 h-4 text-blue-400" />
                                        Export All Data
                                    </h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">Full backup with trades, accounts, strategies & screenshots</p>
                                    <p className="text-[10px] text-muted-foreground/60 mt-1 font-mono">
                                        {trades.length} trades ({trades.reduce((s, t) => s + (t.screenshots?.length || 0), 0)} screenshots) · {accounts.length} accounts · {strategies.length} strategies
                                    </p>
                                </div>
                                <Button onClick={handleExportAll} variant="outline" className="gap-2 shrink-0">
                                    <FileDown className="w-4 h-4" />
                                    Export JSON
                                </Button>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-background border border-border rounded-xl">
                                <div className="min-w-0">
                                    <h3 className="text-sm font-medium flex items-center gap-2">
                                        <Upload className="w-4 h-4 text-amber-400" />
                                        Import Data
                                    </h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">Restore everything including screenshots from a JSON backup</p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".json,application/json"
                                        onChange={handleImportAll}
                                        className="hidden"
                                        id="import-data-input"
                                    />
                                    <Button
                                        onClick={() => fileInputRef.current?.click()}
                                        variant="outline"
                                        className="gap-2"
                                        disabled={importing}
                                    >
                                        {importing ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Importing...
                                            </>
                                        ) : (
                                            <>
                                                <Upload className="w-4 h-4" />
                                                Import JSON
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>

                            {importMsg && (
                                <div className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                                    importMsg.startsWith("Import failed")
                                        ? "bg-red-500/5 border-red-500/20 text-red-400"
                                        : "bg-emerald-500/5 border-emerald-500/20 text-emerald-400"
                                }`}>
                                    {importMsg.startsWith("Import failed")
                                        ? <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                        : <Check className="w-4 h-4 shrink-0 mt-0.5" />
                                    }
                                    <span>{importMsg}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    )
}
