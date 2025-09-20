"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts"
import { type Expense, categoryConfig, getTotalByCategory, formatCurrency } from "@/lib/expense-utils"
import { TrendingUp, PieChartIcon, BarChart3, Sparkles } from "lucide-react"
import { useMemo } from "react"

interface ExpenseChartsProps {
  expenses: Expense[]
}

export function ExpenseCharts({ expenses }: ExpenseChartsProps) {
  const categoryTotals = getTotalByCategory(expenses)

  // Prepare pie chart data
  const pieData = useMemo(() => {
    return Object.entries(categoryTotals)
      .filter(([_, amount]) => amount > 0)
      .map(([category, amount]) => ({
        name: categoryConfig[category as keyof typeof categoryConfig].label,
        value: amount,
        category,
        icon: categoryConfig[category as keyof typeof categoryConfig].icon,
      }))
      .sort((a, b) => b.value - a.value)
  }, [categoryTotals])

  // Prepare line chart data (last 7 days)
  const lineData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - i))
      return date.toISOString().split("T")[0]
    })

    return last7Days.map((date) => {
      const dayExpenses = expenses.filter((expense) => expense.date === date)
      const total = dayExpenses.reduce((sum, expense) => sum + expense.amount, 0)
      const dayName = new Date(date).toLocaleDateString("en-US", { weekday: "short" })

      return {
        date,
        day: dayName,
        amount: total,
        count: dayExpenses.length,
      }
    })
  }, [expenses])

  // Prepare bubble chart data
  const bubbleData = useMemo(() => {
    return expenses
      .slice(0, 10) // Show top 10 expenses
      .map((expense, index) => ({
        ...expense,
        x: index * 100 + Math.random() * 50,
        y: Math.random() * 300 + 50,
        size: Math.max(expense.amount * 2, 20),
      }))
  }, [expenses])

  const NEON_COLORS = [
    "oklch(0.7 0.25 140)", // neon-green
    "oklch(0.7 0.25 240)", // neon-blue
    "oklch(0.7 0.25 320)", // neon-pink
    "oklch(0.8 0.2 80)", // neon-yellow
    "oklch(0.6 0.3 280)", // neon-purple
    "oklch(0.75 0.25 40)", // neon-orange
    "oklch(0.7 0.25 200)", // neon-cyan
  ]

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card/95 backdrop-blur-sm border border-border/50 rounded-lg p-3 shadow-lg shadow-primary/10">
          <p className="text-sm font-medium text-foreground">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {`${entry.name}: ${formatCurrency(entry.value)}`}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-card/95 backdrop-blur-sm border border-border/50 rounded-lg p-3 shadow-lg shadow-primary/10">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{data.icon}</span>
            <span className="text-sm font-medium text-foreground">{data.name}</span>
          </div>
          <p className="text-sm text-primary font-semibold">{formatCurrency(data.value)}</p>
          <p className="text-xs text-muted-foreground">
            {((data.value / pieData.reduce((sum, item) => sum + item.value, 0)) * 100).toFixed(1)}% of total
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <Card className="gradient-expense border-primary/20 shadow-lg shadow-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary/20">
                <PieChartIcon className="h-5 w-5 text-primary" />
              </div>
              <span className="neon-text text-primary">Category Breakdown</span>
              <Sparkles className="h-4 w-4 text-accent animate-pulse-neon" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={2}
                    dataKey="value"
                    animationBegin={0}
                    animationDuration={1000}
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={NEON_COLORS[index % NEON_COLORS.length]}
                        stroke={NEON_COLORS[index % NEON_COLORS.length]}
                        strokeWidth={2}
                        style={{
                          filter: `drop-shadow(0 0 8px ${NEON_COLORS[index % NEON_COLORS.length]}40)`,
                        }}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 gap-2 mt-4">
              {pieData.map((entry, index) => (
                <div key={entry.category} className="flex items-center gap-2 p-2 rounded-lg bg-muted/30">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor: NEON_COLORS[index % NEON_COLORS.length],
                      boxShadow: `0 0 8px ${NEON_COLORS[index % NEON_COLORS.length]}60`,
                    }}
                  />
                  <span className="text-xs">{entry.icon}</span>
                  <span className="text-xs font-medium truncate">{entry.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Line Chart */}
        <Card className="gradient-expense border-neon-blue/20 shadow-lg shadow-neon-blue/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-neon-blue/20">
                <TrendingUp className="h-5 w-5 text-neon-blue" />
              </div>
              <span className="neon-text text-neon-blue">7-Day Spending Trend</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.2 0.05 270)" />
                  <XAxis dataKey="day" stroke="oklch(0.7 0.02 270)" fontSize={12} />
                  <YAxis stroke="oklch(0.7 0.02 270)" fontSize={12} tickFormatter={(value) => `$${value}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="oklch(0.7 0.25 240)"
                    strokeWidth={3}
                    dot={{
                      fill: "oklch(0.7 0.25 240)",
                      strokeWidth: 2,
                      r: 6,
                      filter: "drop-shadow(0 0 8px oklch(0.7 0.25 240))",
                    }}
                    activeDot={{
                      r: 8,
                      fill: "oklch(0.7 0.25 240)",
                      filter: "drop-shadow(0 0 12px oklch(0.7 0.25 240))",
                    }}
                    animationDuration={1500}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bubble Chart */}
      <Card className="gradient-expense border-neon-pink/20 shadow-lg shadow-neon-pink/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-neon-pink/20">
              <BarChart3 className="h-5 w-5 text-neon-pink" />
            </div>
            <span className="neon-text text-neon-pink">Expense Bubbles</span>
            <span className="text-xs text-muted-foreground ml-auto">Bigger bubbles = higher amounts</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative h-80 overflow-hidden rounded-lg bg-muted/20">
            <div className="absolute inset-0 p-4">
              {bubbleData.map((expense, index) => {
                const categoryInfo = categoryConfig[expense.category]
                const color = NEON_COLORS[index % NEON_COLORS.length]

                return (
                  <div
                    key={expense.id}
                    className="absolute rounded-full flex items-center justify-center text-white font-semibold text-xs cursor-pointer transition-all duration-300 hover:scale-110 animate-pulse-neon"
                    style={{
                      left: `${(expense.x / 500) * 100}%`,
                      top: `${(expense.y / 350) * 100}%`,
                      width: `${Math.min(expense.size, 80)}px`,
                      height: `${Math.min(expense.size, 80)}px`,
                      backgroundColor: color,
                      boxShadow: `0 0 20px ${color}60, inset 0 0 20px ${color}20`,
                      transform: "translate(-50%, -50%)",
                    }}
                    title={`${expense.title}: ${formatCurrency(expense.amount)}`}
                  >
                    <div className="text-center">
                      <div className="text-lg mb-1">{categoryInfo.icon}</div>
                      <div className="text-xs font-bold">${expense.amount.toFixed(0)}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Bubble Chart Legend */}
          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground">
              Interactive bubbles showing your recent expenses - hover to see details!
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
