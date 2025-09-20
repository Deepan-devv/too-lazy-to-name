"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Trophy, X, Sparkles, Target, TrendingDown } from "lucide-react"

interface CelebrationPopupProps {
  isVisible: boolean
  type: "success" | "warning" | "achievement"
  title: string
  message: string
  onClose: () => void
}

export function CelebrationPopup({ isVisible, type, title, message, onClose }: CelebrationPopupProps) {
  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    if (isVisible && type === "success") {
      setShowConfetti(true)
      // Auto-hide confetti after animation
      const timer = setTimeout(() => setShowConfetti(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [isVisible, type])

  if (!isVisible) return null

  const getIcon = () => {
    switch (type) {
      case "success":
        return <Trophy className="h-8 w-8 text-neon-green" />
      case "achievement":
        return <Target className="h-8 w-8 text-neon-blue" />
      case "warning":
        return <TrendingDown className="h-8 w-8 text-destructive" />
      default:
        return <Sparkles className="h-8 w-8 text-primary" />
    }
  }

  const getCardStyle = () => {
    switch (type) {
      case "success":
        return "border-neon-green/30 shadow-neon-green/20 bg-neon-green/5"
      case "achievement":
        return "border-neon-blue/30 shadow-neon-blue/20 bg-neon-blue/5"
      case "warning":
        return "border-destructive/30 shadow-destructive/20 bg-destructive/5"
      default:
        return "border-primary/30 shadow-primary/20 bg-primary/5"
    }
  }

  return (
    <>
      {/* Confetti Effect */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-10px`,
                backgroundColor: [
                  "oklch(0.7 0.25 140)",
                  "oklch(0.7 0.25 240)",
                  "oklch(0.7 0.25 320)",
                  "oklch(0.8 0.2 80)",
                  "oklch(0.6 0.3 280)",
                ][Math.floor(Math.random() * 5)],
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
                transform: `rotate(${Math.random() * 360}deg)`,
              }}
            />
          ))}
        </div>
      )}

      {/* Popup Overlay */}
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 flex items-center justify-center p-4">
        <Card
          className={`gradient-expense shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-300 ${getCardStyle()}`}
        >
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`p-3 rounded-full ${type === "success" ? "bg-neon-green/20" : type === "achievement" ? "bg-neon-blue/20" : "bg-destructive/20"}`}
                >
                  {getIcon()}
                </div>
                <div>
                  <h3
                    className={`text-xl font-bold neon-text ${
                      type === "success"
                        ? "text-neon-green"
                        : type === "achievement"
                          ? "text-neon-blue"
                          : "text-destructive"
                    }`}
                  >
                    {title}
                  </h3>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <p className="text-muted-foreground mb-6 leading-relaxed">{message}</p>

            <div className="flex justify-end gap-2">
              <Button onClick={onClose} className="gradient-neon">
                {type === "success" ? "Awesome!" : type === "achievement" ? "Great!" : "Got it"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
