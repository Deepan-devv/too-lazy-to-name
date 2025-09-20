import { type Expense, categoryConfig } from "./expense-utils"

export function exportToCSV(expenses: Expense[], filename = "expenses.csv") {
  const headers = ["Date", "Title", "Category", "Amount", "Note"]

  const csvContent = [
    headers.join(","),
    ...expenses.map((expense) =>
      [
        expense.date,
        `"${expense.title}"`,
        categoryConfig[expense.category].label,
        expense.amount.toString(),
        `"${expense.note || ""}"`,
      ].join(","),
    ),
  ].join("\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", filename)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

export function exportToPDF(expenses: Expense[], filename = "expenses.pdf") {
  // Create a simple HTML structure for PDF generation
  const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const categoryTotals = expenses.reduce(
    (acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount
      return acc
    },
    {} as Record<string, number>,
  )

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Expense Report</title>
      <style>
        body { 
          font-family: Arial, sans-serif; 
          margin: 20px; 
          color: #333;
        }
        .header { 
          text-align: center; 
          margin-bottom: 30px; 
          border-bottom: 2px solid #6366f1;
          padding-bottom: 20px;
        }
        .summary { 
          background: #f8fafc; 
          padding: 20px; 
          border-radius: 8px; 
          margin-bottom: 30px;
        }
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
        }
        .summary-item {
          text-align: center;
          padding: 15px;
          background: white;
          border-radius: 6px;
          border: 1px solid #e2e8f0;
        }
        .summary-value {
          font-size: 24px;
          font-weight: bold;
          color: #6366f1;
        }
        .summary-label {
          font-size: 14px;
          color: #64748b;
          margin-top: 5px;
        }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin-top: 20px;
        }
        th, td { 
          border: 1px solid #e2e8f0; 
          padding: 12px; 
          text-align: left;
        }
        th { 
          background-color: #6366f1; 
          color: white;
          font-weight: 600;
        }
        tr:nth-child(even) { 
          background-color: #f8fafc;
        }
        .category-icon {
          font-size: 18px;
          margin-right: 8px;
        }
        .amount {
          font-weight: 600;
          color: #059669;
        }
        .footer {
          margin-top: 30px;
          text-align: center;
          color: #64748b;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>💰 Expense Report</h1>
        <p>Generated on ${new Date().toLocaleDateString()}</p>
      </div>
      
      <div class="summary">
        <h2>Summary</h2>
        <div class="summary-grid">
          <div class="summary-item">
            <div class="summary-value">${totalAmount.toFixed(2)}</div>
            <div class="summary-label">Total Spent</div>
          </div>
          <div class="summary-item">
            <div class="summary-value">${expenses.length}</div>
            <div class="summary-label">Total Expenses</div>
          </div>
          <div class="summary-item">
            <div class="summary-value">${(totalAmount / Math.max(expenses.length, 1)).toFixed(2)}</div>
            <div class="summary-label">Average Amount</div>
          </div>
        </div>
      </div>

      <h2>Category Breakdown</h2>
      <table>
        <thead>
          <tr>
            <th>Category</th>
            <th>Amount</th>
            <th>Percentage</th>
          </tr>
        </thead>
        <tbody>
          ${Object.entries(categoryTotals)
            .sort(([, a], [, b]) => b - a)
            .map(([category, amount]) => {
              const percentage = ((amount / totalAmount) * 100).toFixed(1)
              const config = categoryConfig[category as keyof typeof categoryConfig]
              return `
                <tr>
                  <td><span class="category-icon">${config.icon}</span>${config.label}</td>
                  <td class="amount">$${amount.toFixed(2)}</td>
                  <td>${percentage}%</td>
                </tr>
              `
            })
            .join("")}
        </tbody>
      </table>

      <h2>Detailed Expenses</h2>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Title</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          ${expenses
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .map((expense) => {
              const config = categoryConfig[expense.category]
              return `
                <tr>
                  <td>${new Date(expense.date).toLocaleDateString()}</td>
                  <td>${expense.title}</td>
                  <td><span class="category-icon">${config.icon}</span>${config.label}</td>
                  <td class="amount">$${expense.amount.toFixed(2)}</td>
                  <td>${expense.note || "-"}</td>
                </tr>
              `
            })
            .join("")}
        </tbody>
      </table>

      <div class="footer">
        <p>Generated by Expense Visualizer - Your vibrant financial journey dashboard</p>
      </div>
    </body>
    </html>
  `

  // Create a new window and print
  const printWindow = window.open("", "_blank")
  if (printWindow) {
    printWindow.document.write(htmlContent)
    printWindow.document.close()

    // Wait for content to load then print
    printWindow.onload = () => {
      printWindow.print()
      printWindow.close()
    }
  }
}
