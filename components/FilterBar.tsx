'use client';

import React from 'react';
import { Category, FilterOptions } from '@/types/expense';
import { Input, Select } from './ui/Input';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

interface FilterBarProps {
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  onExport: () => void;
  expenseCount: number;
}

const categories: (Category | 'All')[] = ['All', 'Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Other'];

export const FilterBar: React.FC<FilterBarProps> = ({ filters, onFilterChange, onExport, expenseCount }) => {
  const handleSearchChange = (value: string) => {
    onFilterChange({ ...filters, searchQuery: value });
  };

  const handleCategoryChange = (value: string) => {
    onFilterChange({ ...filters, category: value as Category | 'All' });
  };

  const handleStartDateChange = (value: string) => {
    onFilterChange({
      ...filters,
      dateRange: {
        startDate: value,
        endDate: filters.dateRange?.endDate || '',
      },
    });
  };

  const handleEndDateChange = (value: string) => {
    onFilterChange({
      ...filters,
      dateRange: {
        startDate: filters.dateRange?.startDate || '',
        endDate: value,
      },
    });
  };

  const handleClearFilters = () => {
    onFilterChange({
      category: 'All',
      searchQuery: '',
      dateRange: undefined,
    });
  };

  const hasActiveFilters =
    filters.searchQuery ||
    (filters.category && filters.category !== 'All') ||
    filters.dateRange?.startDate ||
    filters.dateRange?.endDate;

  return (
    <Card className="mb-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Filter & Search</h3>
          <div className="flex items-center space-x-2">
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                Clear Filters
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={onExport} disabled={expenseCount === 0}>
              Export CSV
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Input
            type="text"
            placeholder="Search expenses..."
            value={filters.searchQuery || ''}
            onChange={e => handleSearchChange(e.target.value)}
          />

          <Select
            value={filters.category || 'All'}
            onChange={e => handleCategoryChange(e.target.value)}
            options={categories.map(cat => ({ value: cat, label: cat }))}
          />

          <Input
            type="date"
            placeholder="Start date"
            value={filters.dateRange?.startDate || ''}
            onChange={e => handleStartDateChange(e.target.value)}
          />

          <Input
            type="date"
            placeholder="End date"
            value={filters.dateRange?.endDate || ''}
            onChange={e => handleEndDateChange(e.target.value)}
          />
        </div>

        {hasActiveFilters && (
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>Active filters:</span>
            {filters.searchQuery && (
              <span className="inline-flex items-center px-2 py-1 rounded-md bg-blue-100 text-blue-700 font-medium">
                Search: {filters.searchQuery}
              </span>
            )}
            {filters.category && filters.category !== 'All' && (
              <span className="inline-flex items-center px-2 py-1 rounded-md bg-blue-100 text-blue-700 font-medium">
                Category: {filters.category}
              </span>
            )}
            {filters.dateRange?.startDate && (
              <span className="inline-flex items-center px-2 py-1 rounded-md bg-blue-100 text-blue-700 font-medium">
                From: {filters.dateRange.startDate}
              </span>
            )}
            {filters.dateRange?.endDate && (
              <span className="inline-flex items-center px-2 py-1 rounded-md bg-blue-100 text-blue-700 font-medium">
                To: {filters.dateRange.endDate}
              </span>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};
