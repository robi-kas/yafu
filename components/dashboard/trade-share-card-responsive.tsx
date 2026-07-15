"use client"

import { useEffect, useRef, useState } from "react"
import { Trade } from "@/context/dashboard-context"
import { TradeShareCard } from "./trade-share-card"

const CARD_WIDTH = 480
const CARD_HEIGHT = 720

interface TradeShareCardResponsiveProps {
  trade: Trade
  onClose?: () => void
  showClose?: boolean
  forCapture?: boolean
}

export function TradeShareCardResponsive({ trade, onClose, showClose, forCapture = false }: TradeShareCardResponsiveProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    if (forCapture) return
    const el = containerRef.current
    if (!el) return

    const update = () => {
      const available = el.offsetWidth
      setScale(Math.min(1, available / CARD_WIDTH))
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [forCapture])

  if (forCapture) {
    return <TradeShareCard trade={trade} onClose={onClose} showClose={showClose} />
  }

  return (
    <div ref={containerRef} className="w-full flex justify-center">
      <div style={{ width: CARD_WIDTH * scale, height: CARD_HEIGHT * scale }}>
        <div
          style={{
            width: CARD_WIDTH,
            height: CARD_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <TradeShareCard trade={trade} onClose={onClose} showClose={showClose} />
        </div>
      </div>
    </div>
  )
}