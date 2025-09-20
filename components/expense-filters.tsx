"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Filter, Search, CalendarIcon, X, Download, FileText } from "lucide-react"
import { type Expense, type ExpenseCategory, categoryConfig } from "@/lib/expense-utils"
import { format } from "date-fns"

interface ExpenseFiltersProps {
  expenses: Expense[]
  onFilteredExpensesChange: (filtered: Expense[]) => void
  onExportCSV: () => void
  onExportPDF: () => void
}

export interface FilterState {
  search: string
  category: ExpenseCategory | "all"
  dateFrom: Date | undefined
  dateTo: Date | undefined
  minAmount: string
  maxAmount: string
}

export function ExpenseFilters({ expenses, onFilteredExpensesChange, onExportCSV, onExportPDF }: ExpenseFiltersProps) {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    category: "all",
    dateFrom: undefined,
    dateTo: undefined,
    minAmount: "",
    maxAmount: "",
  })

  const [isExpanded, setIsExpanded] = useState(false)

  const applyFilters = (newFilters: FilterState) => {
    let filtered = [...expenses]

    // Search filter
    if (newFilters.search) {
      const searchLower = newFilters.search.toLowerCase()
      filtered = filtered.filter(
        (expense) =>
          expense.title.toLowerCase().includes(searchLower) ||
          expense.note?.toLowerCase().includes(searchLower) ||
          categoryConfig[expense.category].label.toLowerCase().includes(searchLower),
      )
    }

    // Category filter
    if (newFilters.category !== "all") {
      filtered = filtered.filter((expense) => expense.category === newFilters.category)
    }

    // Date range filter
    if (newFilters.dateFrom) {
      filtered = filtered.filter((expense) => new Date(expense.date) >= newFilters.dateFrom!)
    }
    if (newFilters.dateTo) {
      filtered = filtered.filter((expense) => new Date(expense.date) <= newFilters.dateTo!)
    }

    // Amount range filter
    if (newFilters.minAmount) {
      const min = Number.parseFloat(newFilters.minAmount)
      if (!Number.isNaN(min)) {
        filtered = filtered.filter((expense) => expense.amount >= min)
      }
    }
    if (newFilters.maxAmount) {
      const max = Number.parseFloat(newFilters.maxAmount)
      if (!Number.isNaN(max)) {
        filtered = filtered.filter((expense) => expense.amount <= max)
      }
    }

    onFilteredExpensesChange(filtered)
  }

  const updateFilter = (key: keyof FilterState, value: any) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    applyFilters(newFilters)
  }

  const clearFilters = () => {
    const clearedFilters: FilterState = {
      search: "",
      category: "all",
      dateFrom: undefined,
      dateTo: undefined,
      minAmount: "",
      maxAmount: "",
    }
    setFilters(clearedFilters)
    applyFilters(clearedFilters)
  }

  const hasActiveFilters = () => {
    return (
      filters.search ||
      filters.category !== "all" ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.minAmount ||
      filters.maxAmount
    )
  }

  const getActiveFilterCount = () => {
    let count = 0
    if (filters.search) count++
    if (filters.category !== "all") count++
    if (filters.dateFrom || filters.dateTo) count++
    if (filters.minAmount || filters.maxAmount) count++
    return count
  }

  return (
    <Card className="gradient-expense border-primary/20 shadow-lg shadow-primary/10">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/20">
              <Filter className="h-5 w-5 text-primary" />
            </div>
            <span className="neon-text text-primary">Filters & Export</span>
            {hasActiveFilters() && (
              <Badge className="bg-accent/20 text-accent border-accent/30">{getActiveFilterCount()} active</Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-muted-foreground hover:text-foreground"
            >
              {isExpanded ? "Less" : "More"} Filters
            </Button>
            {hasActiveFilters() && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Search */}
        <div className="space-y-2">
          <Label htmlFor="search" className="text-sm font-medium">
            Search Expenses
          </Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
              placeholder="Search by title, note, or category..."
              className="pl-10 bg-muted/50 border-border/50 focus:border-primary/50"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="category" className="text-sm font-medium">
              Category
            </Label>
            <Select
              value={filters.category}
              onValueChange={(value: ExpenseCategory | "all") => updateFilter("category", value)}
            >
              <SelectTrigger className="bg-muted/50 border-border/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border/50">
                <SelectItem value="all">All Categories</SelectItem>
                {Object.entries(categoryConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    <div className="flex items-center gap-2">
                      <span>{config.icon}</span>
                      <span>{config.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Export Buttons */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Export Data</Label>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onExportCSV}
                className="flex-1 bg-muted/50 border-border/50 hover:bg-primary/10"
              >
                <Download className="h-4 w-4 mr-1" />
                CSV
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onExportPDF}
                className="flex-1 bg-muted/50 border-border/50 hover:bg-primary/10"
              >
                <FileText className="h-4 w-4 mr-1" />
                PDF
              </Button>
            </div>
          </div>
        </div>

        {/* Expanded Filters */}
        {isExpanded && (
          <div className="space-y-4 pt-4 border-t border-border/50 animate-in slide-in-from-top-2 duration-200">
            {/* Date Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">From Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal bg-muted/50 border-border/50"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.dateFrom ? format(filters.dateFrom, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-card border-border/50" align="start">
                    <Calendar
                      mode="single"
                      selected={filters.dateFrom}
                      onSelect={(date) => updateFilter("dateFrom", date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">To Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal bg-muted/50 border-border/50"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.dateTo ? format(filters.dateTo, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-card border-border/50" align="start">
                    <Calendar
                      mode="single"
                      selected={filters.dateTo}
                      onSelect={(date) => updateFilter("dateTo", date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Amount Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minAmount" className="text-sm font-medium">
                  Min Amount ($)
                </Label>
                <Input
                  id="minAmount"
                  type="number"
                  step="0.01"
                  value={filters.minAmount}
                  onChange={(e) => updateFilter("minAmount", e.target.value)}
                  placeholder="0.00"
                  className="bg-muted/50 border-border/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxAmount" className="text-sm font-medium">
                  Max Amount ($)
                </Label>
                <Input
                  id="maxAmount"
                  type="number"
                  step="0.01"
                  value={filters.maxAmount}
                  onChange={(e) => updateFilter("maxAmount", e.target.value)}
                  placeholder="1000.00"
                  className="bg-muted/50 border-border/50"
                />
              </div>
            </div>
          </div>
        )}

        {/* Filter Summary */}
        {hasActiveFilters() && (
          <div className="pt-4 border-t border-border/50">
            <div className="flex flex-wrap gap-2">
              {filters.search && (
                <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/30">
                  Search: "{filters.search}"
                </Badge>
              )}
              {filters.category !== "all" && (
                <Badge variant="secondary" className="bg-accent/20 text-accent border-accent/30">
                  {categoryConfig[filters.category].icon} {categoryConfig[filters.category].label}
                </Badge>
              )}
              {(filters.dateFrom || filters.dateTo) && (
                <Badge variant="secondary" className="bg-neon-blue/20 text-neon-blue border-neon-blue/30">
                  Date: {filters.dateFrom ? format(filters.dateFrom, "MMM d") : "Start"} -{" "}
                  {filters.dateTo ? format(filters.dateTo, "MMM d") : "End"}
                </Badge>
              )}
              {(filters.minAmount || filters.maxAmount) && (
                <Badge variant="secondary" className="bg-neon-green/20 text-neon-green border-neon-green/30">
                  Amount: {filters.minAmount ? `$${filters.minAmount}` : "$0"} -{" "}
                  {filters.maxAmount ? `$${filters.maxAmount}` : "∞"}
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
