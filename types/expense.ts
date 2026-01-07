export type Category = 'Food' | 'Transportation' | 'Entertainment' | 'Shopping' | 'Bills' | 'Other';

export interface Expense {
  id: string;
  date: string;
  amount: number;
  category: Category;
  description: string;
  createdAt: string;
}

export interface ExpenseFormData {
  date: string;
  amount: string;
  category: Category;
  description: string;
}

export interface DateRange {
  startDate: string;
  endDate: string;
}

export interface FilterOptions {
  dateRange?: DateRange;
  category?: Category | 'All';
  searchQuery?: string;
}

export interface SpendingSummary {
  totalSpending: number;
  monthlySpending: number;
  categoryBreakdown: Record<Category, number>;
  expenseCount: number;
}
