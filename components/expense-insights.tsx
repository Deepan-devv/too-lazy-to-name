"use client"

import type React from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, Target, Award, AlertTriangle, Sparkles } from "lucide-react"
import { type Expense, categoryConfig, formatCurrency, getTotalByCategory } from "@/lib/expense-utils"
import { useMemo } from "react"

interface ExpenseInsightsProps {
  expenses: Expense[]
}

export function ExpenseInsights({ expenses }: ExpenseInsightsProps) {
  const insights = useMemo(() => {
    if (expenses.length === 0) return null

    const categoryTotals = getTotalByCategory(expenses)
    const totalSpent = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0)

    // Find highest spending category
    const highestCategory = Object.entries(categoryTotals).reduce(
      (max, [category, amount]) =>
        amount > max.amount ? { category: category as keyof typeof categoryConfig, amount } : max,
      { category: "food" as keyof typeof categoryConfig, amount: 0 },
    )

    // Calculate average daily spending
    const uniqueDates = [...new Set(expenses.map((e) => e.date))]
    const avgDailySpending = totalSpent / Math.max(uniqueDates.length, 1)

    // Find most expensive single expense
    const mostExpensive = expenses.reduce((max, expense) => (expense.amount > max.amount ? expense : max), expenses[0])

    // Calculate spending trend (last 3 days vs previous 3 days)
    const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    const last3Days = sortedExpenses.filter((_, index) => index < Math.min(expenses.length, 10))
    const previous3Days = sortedExpenses.filter((_, index) => index >= 10 && index < 20)

    const recentTotal = last3Days.reduce((sum, e) => sum + e.amount, 0)
    const previousTotal = previous3Days.reduce((sum, e) => sum + e.amount, 0)
    const trendPercentage = previousTotal > 0 ? ((recentTotal - previousTotal) / previousTotal) * 100 : 0

    return {
      totalSpent,
      highestCategory,
      avgDailySpending,
      mostExpensive,
      trendPercentage,
      categoryTotals,
      expenseCount: expenses.length,
    }
  }, [expenses])

  if (!insights) {
    return (
      <Card className="gradient-expense border-muted-foreground/20">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Target className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground text-center">Add some expenses to see your spending insights!</p>
        </CardContent>
      </Card>
    )
  }

  const { totalSpent, highestCategory, avgDailySpending, mostExpensive, trendPercentage, categoryTotals } = insights

  return (
    <div className="space-y-6">
      {/* Main Insights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Spending Trend */}
        <Card
          className={`gradient-expense shadow-lg transition-all duration-300 ${
            trendPercentage > 0
              ? "border-destructive/30 shadow-destructive/10 hover:shadow-destructive/20"
              : "border-neon-green/30 shadow-neon-green/10 hover:shadow-neon-green/20"
          }`}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              {trendPercentage > 0 ? (
                <TrendingUp className="h-4 w-4 text-destructive" />
              ) : (
                <TrendingDown className="h-4 w-4 text-neon-green" />
              )}
              <span className="text-sm font-medium text-muted-foreground">Spending Trend</span>
            </div>
            <div
              className={`text-2xl font-bold neon-text ${trendPercentage > 0 ? "text-destructive" : "text-neon-green"}`}
            >
              {trendPercentage > 0 ? "+" : ""}
              {trendPercentage.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">vs previous period</p>
          </CardContent>
        </Card>

        {/* Average Daily */}
        <Card className="gradient-expense border-neon-blue/30 shadow-lg shadow-neon-blue/10 hover:shadow-neon-blue/20 transition-all duration-300">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-4 w-4 text-neon-blue" />
              <span className="text-sm font-medium text-muted-foreground">Daily Average</span>
            </div>
            <div className="text-2xl font-bold text-neon-blue neon-text">{formatCurrency(avgDailySpending)}</div>
            <p className="text-xs text-muted-foreground">per day</p>
          </CardContent>
        </Card>

        {/* Top Category */}
        <Card className="gradient-expense border-neon-purple/30 shadow-lg shadow-neon-purple/10 hover:shadow-neon-purple/20 transition-all duration-300">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Award className="h-4 w-4 text-neon-purple" />
              <span className="text-sm font-medium text-muted-foreground">Top Category</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">{categoryConfig[highestCategory.category].icon}</span>
              <div>
                <div className="text-lg font-bold text-neon-purple neon-text">
                  {formatCurrency(highestCategory.amount)}
                </div>
                <p className="text-xs text-muted-foreground">{categoryConfig[highestCategory.category].label}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Biggest Expense */}
        <Card className="gradient-expense border-neon-orange/30 shadow-lg shadow-neon-orange/10 hover:shadow-neon-orange/20 transition-all duration-300">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-neon-orange" />
              <span className="text-sm font-medium text-muted-foreground">Biggest Expense</span>
            </div>
            <div className="text-2xl font-bold text-neon-orange neon-text">{formatCurrency(mostExpensive.amount)}</div>
            <p className="text-xs text-muted-foreground truncate">{mostExpensive.title}</p>
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown */}
      <Card className="gradient-expense border-primary/20 shadow-lg shadow-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/20">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <span className="neon-text text-primary">Category Insights</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(categoryTotals)
            .filter(([_, amount]) => amount > 0)
            .sort(([, a], [, b]) => b - a)
            .map(([category, amount]) => {
              const categoryInfo = categoryConfig[category as keyof typeof categoryConfig]
              const percentage = (amount / totalSpent) * 100

              return (
                <div key={category} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{categoryInfo.icon}</span>
                      <span className="font-medium text-foreground">{categoryInfo.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold ${categoryInfo.color}`}>{formatCurrency(amount)}</span>
                      <Badge variant="secondary" className="text-xs">
                        {percentage.toFixed(1)}%
                      </Badge>
                    </div>
                  </div>
                  <Progress
                    value={percentage}
                    className="h-2"
                    style={
                      {
                        "--progress-background": `oklch(0.12 0.04 270)`,
                        "--progress-foreground": categoryInfo.color.replace("text-", ""),
                      } as React.CSSProperties
                    }
                  />
                </div>
              )
            })}
        </CardContent>
      </Card>
    </div>
  )
}
