"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { toPng } from "html-to-image"
import { Trade } from "@/context/dashboard-context"
import { TradeShareCardResponsive } from "./trade-share-card-responsive"
import { TradeShareCard } from "./trade-share-card"
import { Download, Copy, Check, X, Share2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"

const CARD_WIDTH = 480
const CARD_HEIGHT = 720
const EXPORT_SCALE = 4

interface TradeShareModalProps {
  trade: Trade | null
  onClose: () => void
}

export function TradeShareModal({ trade, onClose }: TradeShareModalProps) {
  const [capturing, setCapturing] = useState(false)
  const [captureError, setCaptureError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [imgDataUrl, setImgDataUrl] = useState<string | null>(null)
  const captureCardRef = useRef<HTMLDivElement>(null)
  const modalRef = useRef<HTMLDivElement>(null)

  const captureImage = useCallback(async () => {
    if (!captureCardRef.current) return

    setCapturing(true)
    setCaptureError(null)
    try {
      const node = captureCardRef.current.querySelector("#trade-share-card") as HTMLElement
      if (!node) throw new Error("Card not found")

      const dataUrl = await toPng(node, {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        pixelRatio: EXPORT_SCALE,
        backgroundColor: "#05070B",
        skipFonts: false,
        fontEmbedCss: "@font-face { font-family: 'SF Pro Display'; src: local('SF Pro Display'), local('-apple-system'), local('BlinkMacSystemFont'); }",
        style: {
          transform: "none",
        },
      })

      setImgDataUrl(dataUrl)
    } catch (err) {
      console.error("Failed to capture trade card:", err)
      setCaptureError("Failed to capture image. Click to retry.")
    } finally {
      setCapturing(false)
    }
  }, [])

  const downloadImage = useCallback(() => {
    if (!imgDataUrl) return
    const a = document.createElement("a")
    const result = trade?.result || (trade?.profitLoss ?? 0 > 0 ? "win" : trade?.profitLoss ?? 0 < 0 ? "loss" : "be")
    a.href = imgDataUrl
    a.download = `YAFI-${trade?.symbol}-${result}-${new Date().toISOString().split("T")[0]}.png`
    a.click()
  }, [imgDataUrl, trade])

  const copyImage = useCallback(async () => {
    if (!imgDataUrl) return
    try {
      const response = await fetch(imgDataUrl)
      const blob = await response.blob()
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy image:", err)
    }
  }, [imgDataUrl])

  useEffect(() => {
    if (trade && !imgDataUrl && !capturing) {
      setTimeout(captureImage, 100)
    }
  }, [trade, imgDataUrl, capturing, captureImage])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  if (!trade) return null

  return (
    <AnimatePresence>
      <motion.div
        ref={modalRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label="Share Trade"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.25, ease: [0.34, 1.56, 0.64, 1] }}
          className="relative max-w-[580px] w-full"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Hidden full-res card for capture */}
          <div ref={captureCardRef} className="absolute -left-full -top-full pointer-events-none" aria-hidden="true">
            <TradeShareCardResponsive trade={trade} showClose={false} forCapture />
          </div>

          {/* Visible responsive card */}
          <TradeShareCardResponsive trade={trade} showClose={true} onClose={onClose} />

          {/* Action Buttons - outside card container */}
          <div className="w-full px-4 pt-4 pb-6 space-y-3">
            {/* Download Button */}
            <Button
              onClick={captureError ? captureImage : downloadImage}
              disabled={capturing || (!imgDataUrl && !captureError)}
              className="w-full gap-3 justify-center py-3 text-base"
              variant={captureError ? "outline" : "default"}
              size="lg"
            >
              <Download className="w-5 h-5" />
              <span>{capturing ? "Rendering..." : captureError ? "Retry Render" : "Download as PNG"}</span>
              {capturing && <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {captureError && <span className="w-5 h-5 text-red-400">!</span>}
            </Button>

            {/* Copy Button */}
            <Button
              onClick={copyImage}
              disabled={capturing || !imgDataUrl}
              className="w-full gap-3 justify-center py-3 text-base"
              variant="outline"
              size="lg"
            >
              <Copy className="w-5 h-5" />
              <span>{copied ? "Copied!" : "Copy to Clipboard"}</span>
            </Button>

            {/* Native Share (mobile) */}
            {typeof navigator !== "undefined" && navigator.share && imgDataUrl && (
              <Button
                onClick={async () => {
                  try {
                    const response = await fetch(imgDataUrl!)
                    const blob = await response.blob()
                    const file = new File([blob], `YAFI-${trade.symbol}.png`, { type: "image/png" })
                    await navigator.share({ files: [file], title: `My ${trade.result?.toUpperCase() || "Trade"} on ${trade.symbol}`, text: `Shared from YAFI Trading Journal` })
                  } catch (err) {
                    if ((err as Error).name !== "AbortError") console.error("Share failed:", err)
                  }
                }}
                className="w-full gap-3 justify-center py-3 text-base"
                variant="outline"
                size="lg"
              >
                <Share2 className="w-5 h-5" />
                <span>Share via...</span>
              </Button>
            )}

            {/* Error message */}
            {captureError && (
              <p className="text-center text-red-400/80 text-xs font-mono">
                {captureError}
              </p>
            )}
          </div>

          {/* Tip */}
          <p className="text-center text-[11px] text-white/30 mt-3 font-mono">
            Tip: Long-press image on mobile to save
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}