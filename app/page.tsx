'use client';

import { useState, useEffect, useMemo } from 'react';
import { Expense, ExpenseFormData, FilterOptions } from '@/types/expense';
import { storage } from '@/lib/storage';
import { generateId, calculateSpendingSummary } from '@/lib/utils';
import { ExpenseForm } from '@/components/ExpenseForm';
import { ExpenseList } from '@/components/ExpenseList';
import { SummaryCards } from '@/components/SummaryCards';
import { FilterBar } from '@/components/FilterBar';
import { CloudExportModal } from '@/components/CloudExportModal';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';

// TODO: Implement dark mode toggle
// - Add theme state (light/dark)
// - Create theme context
// - Update color classes based on theme

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filters, setFilters] = useState<FilterOptions>({
    category: 'All',
    searchQuery: '',
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [isCloudExportModalOpen, setIsCloudExportModalOpen] = useState(false);

  useEffect(() => {
    const loadedExpenses = storage.getExpenses();
    setExpenses(loadedExpenses);
    setIsLoaded(true);
  }, []);

  const handleAddExpense = (data: ExpenseFormData) => {
    const newExpense: Expense = {
      id: generateId(),
      date: data.date,
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description,
      createdAt: new Date().toISOString(),
    };

    const updatedExpenses = [...expenses, newExpense];
    setExpenses(updatedExpenses);
    storage.saveExpenses(updatedExpenses);
  };

  const handleEditExpense = (id: string, data: ExpenseFormData) => {
    const updatedExpenses = expenses.map(exp =>
      exp.id === id
        ? {
            ...exp,
            date: data.date,
            amount: parseFloat(data.amount),
            category: data.category,
            description: data.description,
          }
        : exp
    );

    setExpenses(updatedExpenses);
    storage.saveExpenses(updatedExpenses);
  };

  const handleDeleteExpense = (id: string) => {
    const updatedExpenses = expenses.filter(exp => exp.id !== id);
    setExpenses(updatedExpenses);
    storage.saveExpenses(updatedExpenses);
  };

  const filteredExpenses = useMemo(() => {
    let filtered = [...expenses];

    if (filters.category && filters.category !== 'All') {
      filtered = filtered.filter(exp => exp.category === filters.category);
    }

    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(
        exp =>
          exp.description.toLowerCase().includes(query) ||
          exp.category.toLowerCase().includes(query)
      );
    }

    if (filters.dateRange?.startDate) {
      filtered = filtered.filter(exp => exp.date >= filters.dateRange!.startDate);
    }

    if (filters.dateRange?.endDate) {
      filtered = filtered.filter(exp => exp.date <= filters.dateRange!.endDate);
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, filters]);

  const summary = useMemo(() => calculateSpendingSummary(expenses), [expenses]);

  const handleOpenCloudExport = () => {
    setIsCloudExportModalOpen(true);
  };

  const handleCloseCloudExport = () => {
    setIsCloudExportModalOpen(false);
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading expenses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Personal Finance Manager</h1>
          <p className="text-gray-600">Track and manage your personal expenses with ease</p>
        </header>

        <SummaryCards summary={summary} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Add New Expense</CardTitle>
            </CardHeader>
            <ExpenseForm onSubmit={handleAddExpense} />
          </Card>

          <div className="lg:col-span-2 space-y-6">
            <FilterBar
              filters={filters}
              onFilterChange={setFilters}
              onExport={handleOpenCloudExport}
              expenseCount={filteredExpenses.length}
            />

            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  Recent Expenses
                  <span className="ml-2 text-base font-normal text-gray-600">
                    ({filteredExpenses.length} {filteredExpenses.length === 1 ? 'expense' : 'expenses'})
                  </span>
                </h2>
              </div>
              <ExpenseList
                expenses={filteredExpenses}
                onEdit={handleEditExpense}
                onDelete={handleDeleteExpense}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Cloud Export Modal */}
      <CloudExportModal
        isOpen={isCloudExportModalOpen}
        onClose={handleCloseCloudExport}
        expenses={expenses}
      />
    </div>
  );
}
