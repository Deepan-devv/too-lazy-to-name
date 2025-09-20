"use client"

import { useEffect, useState } from "react"
import { type Expense, getMonthTotal } from "@/lib/expense-utils"

interface BudgetNotification {
  type: "success" | "warning" | "achievement"
  title: string
  message: string
}

export function useBudgetNotifications(expenses: Expense[], monthlyBudget: number) {
  const [notification, setNotification] = useState<BudgetNotification | null>(null)
  const [lastBudgetStatus, setLastBudgetStatus] = useState<string>("")

  useEffect(() => {
    const monthTotal = getMonthTotal(expenses)
    const budgetUsed = (monthTotal / monthlyBudget) * 100
    const isOverBudget = monthTotal > monthlyBudget
    const isNearBudget = budgetUsed > 80 && !isOverBudget

    const currentStatus = isOverBudget ? "over" : isNearBudget ? "near" : budgetUsed < 50 ? "excellent" : "good"

    // Only show notifications when status changes
    if (currentStatus !== lastBudgetStatus && lastBudgetStatus !== "") {
      if (isOverBudget && lastBudgetStatus !== "over") {
        setNotification({
          type: "warning",
          title: "Budget Exceeded!",
          message: `You've spent $${monthTotal.toFixed(2)} this month, which is $${(monthTotal - monthlyBudget).toFixed(2)} over your budget of $${monthlyBudget.toFixed(2)}. Consider reviewing your expenses.`,
        })
      } else if (currentStatus === "excellent" && lastBudgetStatus !== "excellent") {
        setNotification({
          type: "success",
          title: "Excellent Budget Control!",
          message: `You're doing amazing! You've only used ${budgetUsed.toFixed(0)}% of your monthly budget. Keep up the great work!`,
        })
      } else if (currentStatus === "near" && lastBudgetStatus !== "near") {
        setNotification({
          type: "achievement",
          title: "Approaching Budget Limit",
          message: `You've used ${budgetUsed.toFixed(0)}% of your monthly budget. You have $${(monthlyBudget - monthTotal).toFixed(2)} remaining this month.`,
        })
      }
    }

    setLastBudgetStatus(currentStatus)
  }, [expenses, monthlyBudget, lastBudgetStatus])

  const clearNotification = () => {
    setNotification(null)
  }

  return {
    notification,
    clearNotification,
  }
}
