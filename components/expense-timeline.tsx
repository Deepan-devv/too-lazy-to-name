"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, Calendar, Trash2, Edit, ChevronDown, ChevronUp } from "lucide-react"
import { type Expense, categoryConfig, formatCurrency } from "@/lib/expense-utils"

interface ExpenseTimelineProps {
  expenses: Expense[]
  onDeleteExpense?: (id: string) => void
}

export function ExpenseTimeline({ expenses, onDeleteExpense }: ExpenseTimelineProps) {
  const [expandedExpense, setExpandedExpense] = useState<string | null>(null)

  // Group expenses by date
  const groupedExpenses = expenses.reduce(
    (groups, expense) => {
      const date = expense.date
      if (!groups[date]) {
        groups[date] = []
      }
      groups[date].push(expense)
      return groups
    },
    {} as Record<string, Expense[]>,
  )

  // Sort dates in descending order
  const sortedDates = Object.keys(groupedExpenses).sort((a, b) => new Date(b).getTime() - new Date(a).getTime())

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return "Today"
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday"
    } else {
      return date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      })
    }
  }

  const getDayTotal = (expenses: Expense[]) => {
    return expenses.reduce((sum, expense) => sum + expense.amount, 0)
  }

  const toggleExpanded = (expenseId: string) => {
    setExpandedExpense(expandedExpense === expenseId ? null : expenseId)
  }

  if (expenses.length === 0) {
    return (
      <Card className="gradient-expense border-muted-foreground/20">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Clock className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground text-center">
            No expenses yet. Add your first expense to see your timeline!
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="gradient-expense border-primary/20 shadow-lg shadow-primary/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/20">
            <Clock className="h-5 w-5 text-primary" />
          </div>
          <span className="neon-text text-primary">Expense Timeline</span>
          <Badge variant="secondary" className="ml-auto">
            {expenses.length} expenses
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {sortedDates.map((date, dateIndex) => {
          const dayExpenses = groupedExpenses[date]
          const dayTotal = getDayTotal(dayExpenses)

          return (
            <div key={date} className="relative">
              {/* Date Header */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-accent" />
                  <h3 className="font-semibold text-foreground">{formatDate(date)}</h3>
                </div>
                <div className="flex-1 h-px bg-border/50" />
                <Badge className="bg-accent/20 text-accent border-accent/30">{formatCurrency(dayTotal)}</Badge>
              </div>

              {/* Timeline Line */}
              {dateIndex < sortedDates.length - 1 && (
                <div className="absolute left-6 top-16 w-0.5 h-full bg-gradient-to-b from-primary/50 to-transparent" />
              )}

              {/* Expenses for this date */}
              <div className="space-y-3 ml-4">
                {dayExpenses.map((expense, expenseIndex) => {
                  const categoryInfo = categoryConfig[expense.category]
                  const isExpanded = expandedExpense === expense.id

                  return (
                    <div key={expense.id} className="relative">
                      {/* Timeline Marker */}
                      <div
                        className={`absolute -left-6 top-4 w-3 h-3 rounded-full border-2 border-background ${categoryInfo.bgColor} ${categoryInfo.color} neon-glow`}
                        style={{
                          boxShadow: `0 0 12px currentColor`,
                        }}
                      />

                      {/* Expense Card */}
                      <Card
                        className={`gradient-expense border-border/50 hover:border-primary/30 transition-all duration-300 cursor-pointer ${
                          isExpanded ? "shadow-lg shadow-primary/20" : "hover:shadow-md hover:shadow-primary/10"
                        }`}
                        onClick={() => toggleExpanded(expense.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${categoryInfo.bgColor}`}>
                                <span className="text-lg">{categoryInfo.icon}</span>
                              </div>
                              <div>
                                <h4 className="font-semibold text-foreground">{expense.title}</h4>
                                <p className="text-sm text-muted-foreground">{categoryInfo.label}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`font-bold text-lg ${categoryInfo.color} neon-text`}>
                                {formatCurrency(expense.amount)}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="h-4 w-4 text-muted-foreground" />
                              ) : (
                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                              )}
                            </div>
                          </div>

                          {/* Expanded Details */}
                          {isExpanded && (
                            <div className="mt-4 pt-4 border-t border-border/50 space-y-3 animate-in slide-in-from-top-2 duration-200">
                              {expense.note && (
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Note:</p>
                                  <p className="text-sm text-foreground bg-muted/30 rounded-lg p-2">{expense.note}</p>
                                </div>
                              )}

                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Calendar className="h-3 w-3" />
                                  <span>{new Date(expense.date).toLocaleDateString()}</span>
                                </div>

                                {onDeleteExpense && (
                                  <div className="flex gap-2">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 px-2 text-muted-foreground hover:text-foreground"
                                    >
                                      <Edit className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 px-2 text-muted-foreground hover:text-destructive"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        onDeleteExpense(expense.id)
                                      }}
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
