'use client';

import React from 'react';
import { SpendingSummary, Category } from '@/types/expense';
import { formatCurrency, getCategoryColor, getCategoryIcon } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';

interface SummaryCardsProps {
  summary: SpendingSummary;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ summary }) => {
  const topCategories = Object.entries(summary.categoryBreakdown)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .filter(([, amount]) => amount > 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-gray-600 font-medium">Total Spending</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline">
            <span className="text-3xl font-bold text-gray-900">{formatCurrency(summary.totalSpending)}</span>
          </div>
          <p className="text-sm text-gray-600 mt-2">{summary.expenseCount} expenses</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-gray-600 font-medium">This Month</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline">
            <span className="text-3xl font-bold text-gray-900">{formatCurrency(summary.monthlySpending)}</span>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            {summary.totalSpending > 0
              ? `${((summary.monthlySpending / summary.totalSpending) * 100).toFixed(0)}% of total`
              : 'No expenses yet'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-gray-600 font-medium">Top Category</CardTitle>
        </CardHeader>
        <CardContent>
          {topCategories.length > 0 ? (
            <>
              <div className="flex items-center space-x-2 mb-2">
                <div className={`${getCategoryColor(topCategories[0][0] as Category)} w-8 h-8 rounded-lg flex items-center justify-center text-white text-lg`}>
                  {getCategoryIcon(topCategories[0][0] as Category)}
                </div>
                <span className="text-2xl font-bold text-gray-900">{topCategories[0][0]}</span>
              </div>
              <p className="text-lg font-semibold text-gray-700">{formatCurrency(topCategories[0][1])}</p>
            </>
          ) : (
            <p className="text-gray-600">No expenses yet</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-gray-600 font-medium">Average Expense</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline">
            <span className="text-3xl font-bold text-gray-900">
              {summary.expenseCount > 0
                ? formatCurrency(summary.totalSpending / summary.expenseCount)
                : '$0.00'}
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-2">Per transaction</p>
        </CardContent>
      </Card>

      {topCategories.length > 0 && (
        <Card className="md:col-span-2 lg:col-span-4">
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(summary.categoryBreakdown)
                .filter(([, amount]) => amount > 0)
                .sort(([, a], [, b]) => b - a)
                .map(([category, amount]) => {
                  const percentage = summary.totalSpending > 0 ? (amount / summary.totalSpending) * 100 : 0;
                  return (
                    <div key={category} className="flex items-center space-x-3">
                      <div className={`${getCategoryColor(category as Category)} w-10 h-10 rounded-lg flex items-center justify-center text-white text-xl flex-shrink-0`}>
                        {getCategoryIcon(category as Category)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-900">{category}</span>
                          <span className="text-sm font-semibold text-gray-900">{formatCurrency(amount)}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`${getCategoryColor(category as Category)} h-2 rounded-full transition-all duration-300`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                      <span className="text-sm text-gray-600 font-medium w-12 text-right">
                        {percentage.toFixed(0)}%
                      </span>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
