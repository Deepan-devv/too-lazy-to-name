export interface Expense {
  id: string
  title: string
  amount: number
  date: string
  category: ExpenseCategory
  note?: string
}

export type ExpenseCategory = "food" | "transport" | "entertainment" | "bills" | "shopping" | "health" | "other"

export const categoryConfig = {
  food: {
    icon: "🍔",
    color: "text-neon-green",
    bgColor: "bg-neon-green/20",
    label: "Food & Dining",
  },
  transport: {
    icon: "🚗",
    color: "text-neon-blue",
    bgColor: "bg-neon-blue/20",
    label: "Transport",
  },
  entertainment: {
    icon: "🎉",
    color: "text-neon-pink",
    bgColor: "bg-neon-pink/20",
    label: "Entertainment",
  },
  bills: {
    icon: "💡",
    color: "text-neon-yellow",
    bgColor: "bg-neon-yellow/20",
    label: "Bills & Utilities",
  },
  shopping: {
    icon: "🛍️",
    color: "text-neon-purple",
    bgColor: "bg-neon-purple/20",
    label: "Shopping",
  },
  health: {
    icon: "🏥",
    color: "text-neon-cyan",
    bgColor: "bg-neon-cyan/20",
    label: "Health & Fitness",
  },
  other: {
    icon: "📦",
    color: "text-neon-orange",
    bgColor: "bg-neon-orange/20",
    label: "Other",
  },
}

export const demoExpenses: Expense[] = [
  {
    id: "1",
    title: "Morning Coffee",
    amount: 4.5,
    date: new Date().toISOString().split("T")[0],
    category: "food",
    note: "Starbucks latte",
  },
  {
    id: "2",
    title: "Grocery Shopping",
    amount: 67.89,
    date: new Date(Date.now() - 86400000).toISOString().split("T")[0],
    category: "food",
    note: "Weekly groceries",
  },
  {
    id: "3",
    title: "Uber Ride",
    amount: 12.3,
    date: new Date(Date.now() - 172800000).toISOString().split("T")[0],
    category: "transport",
    note: "To downtown",
  },
  {
    id: "4",
    title: "Netflix Subscription",
    amount: 15.99,
    date: new Date(Date.now() - 259200000).toISOString().split("T")[0],
    category: "entertainment",
    note: "Monthly subscription",
  },
  {
    id: "5",
    title: "Electricity Bill",
    amount: 89.45,
    date: new Date(Date.now() - 345600000).toISOString().split("T")[0],
    category: "bills",
    note: "Monthly utility bill",
  },
]

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

export function getTotalByCategory(expenses: Expense[]): Record<ExpenseCategory, number> {
  return expenses.reduce(
    (acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount
      return acc
    },
    {} as Record<ExpenseCategory, number>,
  )
}

export function getTodayTotal(expenses: Expense[]): number {
  const today = new Date().toISOString().split("T")[0]
  return expenses.filter((expense) => expense.date === today).reduce((sum, expense) => sum + expense.amount, 0)
}

export function getMonthTotal(expenses: Expense[]): number {
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()

  return expenses
    .filter((expense) => {
      const expenseDate = new Date(expense.date)
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear
    })
    .reduce((sum, expense) => sum + expense.amount, 0)
}
