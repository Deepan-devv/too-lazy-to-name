"use client"

import { useState, useEffect } from "react"
import { ExpenseForm } from "@/components/expense-form"
import { ExpenseSummary } from "@/components/expense-summary"
import { ExpenseCharts } from "@/components/expense-charts"
import { ExpenseTimeline } from "@/components/expense-timeline"
import { ExpenseInsights } from "@/components/expense-insights"
import { BudgetGauge } from "@/components/budget-gauge"
import { CelebrationPopup } from "@/components/celebration-popup"
import { ExpenseFilters } from "@/components/expense-filters"
import { useLocalStorage } from "@/hooks/use-local-storage"
import { useBudgetNotifications } from "@/hooks/use-budget-notifications"
import { type Expense, demoExpenses, getMonthTotal } from "@/lib/expense-utils"
import { exportToCSV, exportToPDF } from "@/lib/export-utils"
import { Sparkles, Zap, BarChart3, Clock, Target, DollarSign } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useLocalStorage<Expense[]>("expenses", [])
  const [monthlyBudget, setMonthlyBudget] = useLocalStorage<number>("monthlyBudget", 2000)
  const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  const { notification, clearNotification } = useBudgetNotifications(expenses, monthlyBudget)

  useEffect(() => {
    // Initialize with demo data if no expenses exist
    if (expenses.length === 0) {
      setExpenses(demoExpenses)
    }
    setFilteredExpenses(expenses)
    setIsLoaded(true)
  }, [expenses.length, setExpenses])

  // Update filtered expenses when expenses change
  useEffect(() => {
    setFilteredExpenses(expenses)
  }, [expenses])

  const handleAddExpense = (expense: Expense) => {
    setExpenses((prev) => [expense, ...prev])
  }

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id))
  }

  const handleBudgetChange = (budget: number) => {
    setMonthlyBudget(budget)
  }

  const handleFilteredExpensesChange = (filtered: Expense[]) => {
    setFilteredExpenses(filtered)
  }

  const handleExportCSV = () => {
    const filename = `expenses_${new Date().toISOString().split("T")[0]}.csv`
    exportToCSV(filteredExpenses, filename)
  }

  const handleExportPDF = () => {
    const filename = `expenses_${new Date().toISOString().split("T")[0]}.pdf`
    exportToPDF(filteredExpenses, filename)
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-primary">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <span className="text-lg font-medium">Loading your expenses...</span>
        </div>
      </div>
    )
  }

  const monthTotal = getMonthTotal(expenses)
  const isFiltered = filteredExpenses.length !== expenses.length

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl gradient-neon">
                <Zap className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-3xl font-bold neon-text text-primary">Expense Visualizer</h1>
                <p className="text-muted-foreground flex items-center gap-1">
                  <Sparkles className="h-4 w-4 text-accent" />
                  Your vibrant financial journey dashboard
                </p>
              </div>
            </div>
            {isFiltered && (
              <Badge className="bg-accent/20 text-accent border-accent/30">
                Showing {filteredExpenses.length} of {expenses.length} expenses
              </Badge>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Summary Cards */}
        <ExpenseSummary expenses={expenses} monthlyBudget={monthlyBudget} />

        {/* Budget Gauge */}
        <BudgetGauge monthlySpent={monthTotal} monthlyBudget={monthlyBudget} onBudgetChange={handleBudgetChange} />

        {/* Filters */}
        <ExpenseFilters
          expenses={expenses}
          onFilteredExpensesChange={handleFilteredExpensesChange}
          onExportCSV={handleExportCSV}
          onExportPDF={handleExportPDF}
        />

        {/* Tabbed Content */}
        <Tabs defaultValue="charts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-card/50 border border-border/50">
            <TabsTrigger value="charts" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Charts
            </TabsTrigger>
            <TabsTrigger value="timeline" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Timeline
            </TabsTrigger>
            <TabsTrigger value="insights" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              Insights
            </TabsTrigger>
            <TabsTrigger value="budget" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Budget
            </TabsTrigger>
          </TabsList>

          <TabsContent value="charts" className="space-y-6">
            <ExpenseCharts expenses={filteredExpenses} />
          </TabsContent>

          <TabsContent value="timeline" className="space-y-6">
            <ExpenseTimeline expenses={filteredExpenses} onDeleteExpense={handleDeleteExpense} />
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <ExpenseInsights expenses={filteredExpenses} />
          </TabsContent>

          <TabsContent value="budget" className="space-y-6">
            <BudgetGauge monthlySpent={monthTotal} monthlyBudget={monthlyBudget} onBudgetChange={handleBudgetChange} />
          </TabsContent>
        </Tabs>

        {/* Add Expense Form */}
        <ExpenseForm onAddExpense={handleAddExpense} />

        <div className="text-center text-muted-foreground">
          <p className="flex items-center justify-center gap-2">
            <Sparkles className="h-4 w-4 text-accent animate-pulse-neon" />
            Your vibrant expense tracker is now complete!
            <Sparkles className="h-4 w-4 text-accent animate-pulse-neon" />
          </p>
        </div>
      </main>

      {notification && (
        <CelebrationPopup
          isVisible={true}
          type={notification.type}
          title={notification.title}
          message={notification.message}
          onClose={clearNotification}
        />
      )}
    </div>
  )
}
