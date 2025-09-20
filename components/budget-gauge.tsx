"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Settings, Target, AlertTriangle, Trophy, Edit } from "lucide-react"
import { formatCurrency } from "@/lib/expense-utils"

interface BudgetGaugeProps {
  monthlySpent: number
  monthlyBudget: number
  onBudgetChange: (budget: number) => void
}

export function BudgetGauge({ monthlySpent, monthlyBudget, onBudgetChange }: BudgetGaugeProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [budgetInput, setBudgetInput] = useState(monthlyBudget.toString())
  const [animationKey, setAnimationKey] = useState(0)

  const budgetUsed = (monthlySpent / monthlyBudget) * 100
  const isOverBudget = monthlySpent > monthlyBudget
  const isNearBudget = budgetUsed > 80 && !isOverBudget
  const remaining = monthlyBudget - monthlySpent

  // Trigger animation when budget status changes
  useEffect(() => {
    setAnimationKey((prev) => prev + 1)
  }, [isOverBudget, isNearBudget])

  const handleSaveBudget = () => {
    const newBudget = Number.parseFloat(budgetInput)
    if (newBudget > 0) {
      onBudgetChange(newBudget)
      setIsEditing(false)
    }
  }

  const getGaugeColor = () => {
    if (isOverBudget) return "text-destructive"
    if (isNearBudget) return "text-neon-yellow"
    return "text-neon-green"
  }

  const getGaugeBgColor = () => {
    if (isOverBudget) return "bg-destructive"
    if (isNearBudget) return "bg-neon-yellow"
    return "bg-neon-green"
  }

  const getStatusMessage = () => {
    if (isOverBudget) return "Over Budget!"
    if (isNearBudget) return "Approaching Limit"
    if (budgetUsed < 25) return "Excellent Control!"
    if (budgetUsed < 50) return "On Track"
    return "Good Progress"
  }

  return (
    <Card
      className={`gradient-expense shadow-lg transition-all duration-500 ${
        isOverBudget
          ? "border-destructive/30 shadow-destructive/20"
          : isNearBudget
            ? "border-neon-yellow/30 shadow-neon-yellow/20"
            : "border-neon-green/30 shadow-neon-green/20"
      }`}
      key={animationKey}
    >
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${isOverBudget ? "bg-destructive/20" : "bg-primary/20"}`}>
              <Target className={`h-5 w-5 ${isOverBudget ? "text-destructive" : "text-primary"}`} />
            </div>
            <span className={`neon-text ${isOverBudget ? "text-destructive" : "text-primary"}`}>Monthly Budget</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsEditing(!isEditing)}
            className="h-8 w-8 p-0 hover:bg-primary/10"
          >
            {isEditing ? <Settings className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Budget Input */}
        {isEditing && (
          <div className="space-y-3 p-4 rounded-lg bg-muted/30 border border-border/50">
            <Label htmlFor="budget" className="text-sm font-medium">
              Set Monthly Budget
            </Label>
            <div className="flex gap-2">
              <Input
                id="budget"
                type="number"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                placeholder="Enter budget amount"
                className="bg-background/50"
              />
              <Button onClick={handleSaveBudget} size="sm" className="gradient-neon">
                Save
              </Button>
            </div>
          </div>
        )}

        {/* Gauge Visualization */}
        <div className="space-y-4">
          {/* Circular Progress */}
          <div className="relative flex items-center justify-center">
            <div className="relative w-48 h-48">
              {/* Background Circle */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="oklch(0.2 0.05 270)"
                  strokeWidth="8"
                  fill="transparent"
                  className="opacity-30"
                />
                {/* Progress Circle */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke={
                    isOverBudget ? "oklch(0.6 0.25 15)" : isNearBudget ? "oklch(0.8 0.2 80)" : "oklch(0.7 0.25 140)"
                  }
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={`${Math.min(budgetUsed * 2.51, 251.2)} 251.2`}
                  className={`transition-all duration-1000 ${
                    isOverBudget ? "animate-pulse-neon" : ""
                  } drop-shadow-[0_0_8px_currentColor]`}
                  strokeLinecap="round"
                />
              </svg>

              {/* Center Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className={`text-3xl font-bold neon-text ${getGaugeColor()}`}>{budgetUsed.toFixed(0)}%</div>
                <div className="text-sm text-muted-foreground">of budget used</div>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <div className="flex justify-center">
            <Badge
              className={`px-4 py-2 text-sm font-semibold ${
                isOverBudget
                  ? "bg-destructive/20 text-destructive border-destructive/30 animate-pulse-neon"
                  : isNearBudget
                    ? "bg-neon-yellow/20 text-neon-yellow border-neon-yellow/30"
                    : "bg-neon-green/20 text-neon-green border-neon-green/30"
              }`}
            >
              {isOverBudget && <AlertTriangle className="h-4 w-4 mr-1" />}
              {!isOverBudget && budgetUsed < 50 && <Trophy className="h-4 w-4 mr-1" />}
              {getStatusMessage()}
            </Badge>
          </div>

          {/* Budget Details */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Spent</p>
              <p className={`font-bold ${getGaugeColor()}`}>{formatCurrency(monthlySpent)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Budget</p>
              <p className="font-bold text-foreground">{formatCurrency(monthlyBudget)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Remaining</p>
              <p className={`font-bold ${remaining >= 0 ? "text-neon-green" : "text-destructive"}`}>
                {formatCurrency(Math.abs(remaining))}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Progress</span>
              <span>{formatCurrency(monthlyBudget)}</span>
            </div>
            <div className="relative">
              <Progress
                value={Math.min(budgetUsed, 100)}
                className={`h-3 ${isOverBudget ? "animate-pulse-neon" : ""}`}
              />
              {/* Overflow indicator */}
              {isOverBudget && (
                <div
                  className="absolute top-0 right-0 h-3 bg-destructive/60 animate-pulse-neon"
                  style={{ width: `${Math.min((budgetUsed - 100) * 0.5, 50)}%` }}
                />
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
