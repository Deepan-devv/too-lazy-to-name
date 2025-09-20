"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Sparkles } from "lucide-react"
import { type Expense, type ExpenseCategory, categoryConfig, generateId } from "@/lib/expense-utils"

interface ExpenseFormProps {
  onAddExpense: (expense: Expense) => void
}

export function ExpenseForm({ onAddExpense }: ExpenseFormProps) {
  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState<ExpenseCategory>("food")
  const [note, setNote] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !amount) return

    setIsSubmitting(true)

    const expense: Expense = {
      id: generateId(),
      title,
      amount: Number.parseFloat(amount),
      date: new Date().toISOString().split("T")[0],
      category,
      note: note || undefined,
    }

    // Add a small delay for animation effect
    await new Promise((resolve) => setTimeout(resolve, 300))

    onAddExpense(expense)

    // Reset form
    setTitle("")
    setAmount("")
    setNote("")
    setIsSubmitting(false)
  }

  return (
    <Card className="gradient-expense border-primary/20 shadow-lg shadow-primary/10">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-xl font-bold">
          <div className="p-2 rounded-lg bg-primary/20">
            <Plus className="h-5 w-5 text-primary" />
          </div>
          <span className="neon-text text-primary">Quick Add Expense</span>
          <Sparkles className="h-4 w-4 text-accent animate-pulse-neon" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium text-foreground/90">
                Expense Title
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Morning Coffee"
                className="bg-muted/50 border-border/50 focus:border-primary/50 focus:ring-primary/20"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount" className="text-sm font-medium text-foreground/90">
                Amount ($)
              </Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="bg-muted/50 border-border/50 focus:border-primary/50 focus:ring-primary/20"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category" className="text-sm font-medium text-foreground/90">
              Category
            </Label>
            <Select value={category} onValueChange={(value: ExpenseCategory) => setCategory(value)}>
              <SelectTrigger className="bg-muted/50 border-border/50 focus:border-primary/50 focus:ring-primary/20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border/50">
                {Object.entries(categoryConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="focus:bg-primary/10">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{config.icon}</span>
                      <span>{config.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="note" className="text-sm font-medium text-foreground/90">
              Note (Optional)
            </Label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note about this expense..."
              className="bg-muted/50 border-border/50 focus:border-primary/50 focus:ring-primary/20 resize-none"
              rows={2}
            />
          </div>

          <Button
            type="submit"
            className="w-full gradient-neon text-primary-foreground font-semibold py-3 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/20"
            disabled={isSubmitting || !title || !amount}
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Adding Expense...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Expense
              </div>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
