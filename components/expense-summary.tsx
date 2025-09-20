"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, Calendar, Target, Trophy } from "lucide-react"
import { type Expense, formatCurrency, getTodayTotal, getMonthTotal } from "@/lib/expense-utils"

interface ExpenseSummaryProps {
  expenses: Expense[]
  monthlyBudget?: number
}

export function ExpenseSummary({ expenses, monthlyBudget = 2000 }: ExpenseSummaryProps) {
  const todayTotal = getTodayTotal(expenses)
  const monthTotal = getMonthTotal(expenses)
  const budgetUsed = (monthTotal / monthlyBudget) * 100
  const isOverBudget = monthTotal > monthlyBudget
  const isNearBudget = budgetUsed > 80 && !isOverBudget

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Today's Spending */}
      <Card className="gradient-expense border-neon-green/30 shadow-lg shadow-neon-green/10 hover:shadow-neon-green/20 transition-all duration-300">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Calendar className="h-4 w-4 text-neon-green" />
            {"Today's Spending"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="text-3xl font-bold text-neon-green neon-text animate-pulse-neon">
              {formatCurrency(todayTotal)}
            </div>
            <Badge variant="secondary" className="bg-neon-green/20 text-neon-green border-neon-green/30">
              <TrendingUp className="h-3 w-3 mr-1" />
              Today
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Spending */}
      <Card className="gradient-expense border-neon-blue/30 shadow-lg shadow-neon-blue/10 hover:shadow-neon-blue/20 transition-all duration-300">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Target className="h-4 w-4 text-neon-blue" />
            Monthly Total
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="text-3xl font-bold text-neon-blue neon-text">{formatCurrency(monthTotal)}</div>
            <div className="flex items-center gap-2">
              <Badge
                variant="secondary"
                className={`${
                  isOverBudget
                    ? "bg-destructive/20 text-destructive border-destructive/30"
                    : isNearBudget
                      ? "bg-neon-yellow/20 text-neon-yellow border-neon-yellow/30"
                      : "bg-neon-blue/20 text-neon-blue border-neon-blue/30"
                }`}
              >
                {budgetUsed.toFixed(0)}% of budget
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Budget Status */}
      <Card
        className={`gradient-expense shadow-lg transition-all duration-300 ${
          isOverBudget
            ? "border-destructive/30 shadow-destructive/10 hover:shadow-destructive/20"
            : "border-neon-purple/30 shadow-neon-purple/10 hover:shadow-neon-purple/20"
        }`}
      >
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Trophy className={`h-4 w-4 ${isOverBudget ? "text-destructive" : "text-neon-purple"}`} />
            Budget Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className={`text-3xl font-bold neon-text ${isOverBudget ? "text-destructive" : "text-neon-purple"}`}>
              {formatCurrency(monthlyBudget - monthTotal)}
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Remaining</span>
                <span>{formatCurrency(monthlyBudget)}</span>
              </div>
              <div className="w-full bg-muted/30 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    isOverBudget
                      ? "bg-destructive animate-pulse-neon"
                      : isNearBudget
                        ? "bg-neon-yellow"
                        : "bg-neon-purple"
                  }`}
                  style={{ width: `${Math.min(budgetUsed, 100)}%` }}
                />
              </div>
            </div>
            {isOverBudget && (
              <Badge variant="destructive" className="w-full justify-center animate-pulse-neon">
                ⚠️ Over Budget!
              </Badge>
            )}
            {!isOverBudget && budgetUsed < 50 && (
              <Badge className="w-full justify-center bg-neon-purple/20 text-neon-purple border-neon-purple/30">
                🏆 Great job staying on track!
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
