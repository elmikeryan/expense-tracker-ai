import { Expense, Category } from '@/types/expense';
import { formatCurrency, formatDate } from './utils';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  dateRange?: {
    startDate: string;
    endDate: string;
  };
  categories?: Category[];
  includeMetadata?: boolean;
}

export interface ExportPreview {
  expenses: Expense[];
  totalAmount: number;
  recordCount: number;
  dateRange: string;
  categories: string;
}

/**
 * Filter expenses based on export options
 */
export const filterExpensesForExport = (
  expenses: Expense[],
  options: Partial<ExportOptions>
): Expense[] => {
  let filtered = [...expenses];

  // Filter by date range
  if (options.dateRange?.startDate) {
    filtered = filtered.filter(exp => exp.date >= options.dateRange!.startDate);
  }
  if (options.dateRange?.endDate) {
    filtered = filtered.filter(exp => exp.date <= options.dateRange!.endDate);
  }

  // Filter by categories
  if (options.categories && options.categories.length > 0) {
    filtered = filtered.filter(exp => options.categories!.includes(exp.category));
  }

  return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

/**
 * Generate preview data for export
 */
export const generateExportPreview = (
  expenses: Expense[],
  options: Partial<ExportOptions>
): ExportPreview => {
  const filtered = filterExpensesForExport(expenses, options);
  const totalAmount = filtered.reduce((sum, exp) => sum + exp.amount, 0);

  let dateRange = 'All time';
  if (options.dateRange?.startDate && options.dateRange?.endDate) {
    dateRange = `${formatDate(options.dateRange.startDate)} - ${formatDate(options.dateRange.endDate)}`;
  } else if (options.dateRange?.startDate) {
    dateRange = `From ${formatDate(options.dateRange.startDate)}`;
  } else if (options.dateRange?.endDate) {
    dateRange = `Until ${formatDate(options.dateRange.endDate)}`;
  }

  let categories = 'All categories';
  if (options.categories && options.categories.length > 0) {
    categories = options.categories.join(', ');
  }

  return {
    expenses: filtered,
    totalAmount,
    recordCount: filtered.length,
    dateRange,
    categories,
  };
};

/**
 * Escape CSV cell content
 */
const escapeCSVCell = (cell: string): string => {
  // If cell contains comma, quote, or newline, wrap in quotes and escape existing quotes
  if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
    return `"${cell.replace(/"/g, '""')}"`;
  }
  return cell;
};

/**
 * Export expenses to CSV format
 */
export const exportToCSV = (expenses: Expense[], filename: string): void => {
  const headers = ['Date', 'Category', 'Description', 'Amount'];
  const rows = expenses.map(exp => [
    exp.date,
    exp.category,
    exp.description,
    exp.amount.toFixed(2),
  ]);

  const csvContent = [
    headers.map(escapeCSVCell).join(','),
    ...rows.map(row => row.map(escapeCSVCell).join(',')),
  ].join('\n');

  downloadFile(csvContent, `${filename}.csv`, 'text/csv;charset=utf-8;');
};

/**
 * Export expenses to JSON format
 */
export const exportToJSON = (
  expenses: Expense[],
  filename: string,
  includeMetadata: boolean = true
): void => {
  const data = includeMetadata
    ? {
        metadata: {
          exportDate: new Date().toISOString(),
          recordCount: expenses.length,
          totalAmount: expenses.reduce((sum, exp) => sum + exp.amount, 0),
          version: '2.0',
        },
        expenses: expenses.map(exp => ({
          id: exp.id,
          date: exp.date,
          category: exp.category,
          description: exp.description,
          amount: exp.amount,
          createdAt: exp.createdAt,
        })),
      }
    : expenses;

  const jsonContent = JSON.stringify(data, null, 2);
  downloadFile(jsonContent, `${filename}.json`, 'application/json;charset=utf-8;');
};

/**
 * Export expenses to PDF format
 */
export const exportToPDF = (expenses: Expense[], filename: string): void => {
  // Create a styled HTML document for PDF
  const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const exportDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Expense Report</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
      max-width: 800px;
      margin: 40px auto;
      padding: 20px;
      color: #333;
    }
    .header {
      text-align: center;
      margin-bottom: 40px;
      border-bottom: 3px solid #2563eb;
      padding-bottom: 20px;
    }
    h1 {
      color: #1e40af;
      margin: 0 0 10px 0;
      font-size: 32px;
    }
    .export-info {
      color: #6b7280;
      font-size: 14px;
    }
    .summary {
      background: #eff6ff;
      border-left: 4px solid #2563eb;
      padding: 15px 20px;
      margin-bottom: 30px;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      margin: 8px 0;
    }
    .summary-label {
      font-weight: 600;
      color: #1e40af;
    }
    .summary-value {
      color: #374151;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    thead {
      background: #1e40af;
      color: white;
    }
    th {
      padding: 12px;
      text-align: left;
      font-weight: 600;
    }
    td {
      padding: 12px;
      border-bottom: 1px solid #e5e7eb;
    }
    tr:hover {
      background: #f9fafb;
    }
    .amount {
      text-align: right;
      font-weight: 600;
      color: #dc2626;
    }
    .category {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }
    .category-food { background: #fed7aa; color: #9a3412; }
    .category-transportation { background: #bfdbfe; color: #1e3a8a; }
    .category-entertainment { background: #e9d5ff; color: #581c87; }
    .category-shopping { background: #fbcfe8; color: #831843; }
    .category-bills { background: #fecaca; color: #7f1d1d; }
    .category-other { background: #e5e7eb; color: #374151; }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #e5e7eb;
      text-align: center;
      color: #6b7280;
      font-size: 12px;
    }
    .total-row {
      background: #f3f4f6;
      font-weight: 700;
      font-size: 16px;
      color: #1f2937;
    }
    @media print {
      body { margin: 0; padding: 20px; }
      tr { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>📊 Expense Report</h1>
    <div class="export-info">Generated on ${exportDate}</div>
  </div>

  <div class="summary">
    <div class="summary-row">
      <span class="summary-label">Total Records:</span>
      <span class="summary-value">${expenses.length} expenses</span>
    </div>
    <div class="summary-row">
      <span class="summary-label">Total Amount:</span>
      <span class="summary-value">${formatCurrency(totalAmount)}</span>
    </div>
    <div class="summary-row">
      <span class="summary-label">Average per Expense:</span>
      <span class="summary-value">${formatCurrency(totalAmount / expenses.length)}</span>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Category</th>
        <th>Description</th>
        <th style="text-align: right;">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${expenses
        .map(
          exp => `
        <tr>
          <td>${formatDate(exp.date)}</td>
          <td><span class="category category-${exp.category.toLowerCase()}">${exp.category}</span></td>
          <td>${exp.description}</td>
          <td class="amount">${formatCurrency(exp.amount)}</td>
        </tr>
      `
        )
        .join('')}
      <tr class="total-row">
        <td colspan="3" style="text-align: right; padding-right: 20px;">TOTAL</td>
        <td class="amount">${formatCurrency(totalAmount)}</td>
      </tr>
    </tbody>
  </table>

  <div class="footer">
    <p>Personal Finance Manager - Expense Tracking System</p>
    <p>This report contains ${expenses.length} expense record${expenses.length !== 1 ? 's' : ''}</p>
  </div>
</body>
</html>
  `;

  // Create a new window for PDF printing
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.document.title = filename;

    // Wait for content to load, then trigger print
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 250);
    };
  }
};

/**
 * Helper function to download a file
 */
const downloadFile = (content: string, filename: string, mimeType: string): void => {
  const blob = new Blob([content], { type: mimeType });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Clean up the URL object
  setTimeout(() => URL.revokeObjectURL(url), 100);
};

/**
 * Main export function that handles all formats
 */
export const performExport = async (
  expenses: Expense[],
  options: ExportOptions
): Promise<void> => {
  const filteredExpenses = filterExpensesForExport(expenses, options);

  if (filteredExpenses.length === 0) {
    throw new Error('No expenses to export with the selected filters');
  }

  // Simulate async operation with slight delay for loading state
  await new Promise(resolve => setTimeout(resolve, 500));

  switch (options.format) {
    case 'csv':
      exportToCSV(filteredExpenses, options.filename);
      break;
    case 'json':
      exportToJSON(filteredExpenses, options.filename, options.includeMetadata);
      break;
    case 'pdf':
      exportToPDF(filteredExpenses, options.filename);
      break;
    default:
      throw new Error(`Unsupported export format: ${options.format}`);
  }
};
