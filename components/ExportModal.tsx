'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Expense, Category } from '@/types/expense';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Input, Select } from './ui/Input';
import { Card } from './ui/Card';
import {
  ExportFormat,
  ExportOptions,
  generateExportPreview,
  performExport,
  ExportPreview,
} from '@/lib/advancedExport';
import { formatCurrency, formatDate } from '@/lib/utils';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

const CATEGORIES: Category[] = ['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Other'];

const FORMAT_OPTIONS = [
  { value: 'csv', label: 'CSV - Spreadsheet Format', icon: '📊' },
  { value: 'json', label: 'JSON - Data Format', icon: '🔧' },
  { value: 'pdf', label: 'PDF - Print Ready Report', icon: '📄' },
];

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, expenses }) => {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [filename, setFilename] = useState('expense-export');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Generate preview data
  const preview: ExportPreview = useMemo(() => {
    return generateExportPreview(expenses, {
      dateRange: startDate || endDate ? { startDate, endDate } : undefined,
      categories: selectedCategories.length > 0 ? selectedCategories : undefined,
    });
  }, [expenses, startDate, endDate, selectedCategories]);

  // Reset filename when format changes
  useEffect(() => {
    const timestamp = new Date().toISOString().split('T')[0];
    setFilename(`expense-export-${timestamp}`);
  }, [format]);

  // Reset states when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setExportError(null);
      setExportSuccess(false);
    }
  }, [isOpen]);

  const toggleCategory = (category: Category) => {
    setSelectedCategories(prev =>
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const selectAllCategories = () => {
    setSelectedCategories(CATEGORIES);
  };

  const clearAllCategories = () => {
    setSelectedCategories([]);
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      setExportError(null);
      setExportSuccess(false);

      const options: ExportOptions = {
        format,
        filename,
        dateRange: startDate || endDate ? { startDate, endDate } : undefined,
        categories: selectedCategories.length > 0 ? selectedCategories : undefined,
        includeMetadata: format === 'json' ? includeMetadata : undefined,
      };

      await performExport(expenses, options);

      setExportSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="border-b border-gray-200 pb-4">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <span>📤</span>
            <span>Export Data</span>
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Configure your export options and download your expense data
          </p>
        </div>

        {/* Export Summary Card */}
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-xs font-medium text-gray-600 uppercase tracking-wider">Records</div>
              <div className="text-2xl font-bold text-gray-900 mt-1">{preview.recordCount}</div>
            </div>
            <div>
              <div className="text-xs font-medium text-gray-600 uppercase tracking-wider">Total Amount</div>
              <div className="text-2xl font-bold text-blue-600 mt-1">{formatCurrency(preview.totalAmount)}</div>
            </div>
            <div className="col-span-2">
              <div className="text-xs font-medium text-gray-600 uppercase tracking-wider">Date Range</div>
              <div className="text-sm font-semibold text-gray-900 mt-1">{preview.dateRange}</div>
            </div>
          </div>
        </Card>

        {/* Format Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Export Format</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {FORMAT_OPTIONS.map(option => (
              <button
                key={option.value}
                onClick={() => setFormat(option.value as ExportFormat)}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  format === option.value
                    ? 'border-blue-500 bg-blue-50 shadow-md'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{option.icon}</span>
                  <div>
                    <div className="font-semibold text-gray-900">{option.value.toUpperCase()}</div>
                    <div className="text-xs text-gray-600">{option.label.split(' - ')[1]}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Filename */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Filename
            <span className="ml-2 text-xs font-normal text-gray-500">
              (extension will be added automatically)
            </span>
          </label>
          <Input
            type="text"
            value={filename}
            onChange={e => setFilename(e.target.value)}
            placeholder="my-expenses"
          />
        </div>

        {/* Date Range Filters */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Date Range (Optional)</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Start Date</label>
              <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">End Date</label>
              <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-semibold text-gray-700">
              Categories (Optional)
            </label>
            <div className="flex gap-2">
              <button
                onClick={selectAllCategories}
                className="text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                Select All
              </button>
              <span className="text-gray-400">|</span>
              <button
                onClick={clearAllCategories}
                className="text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                Clear All
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => toggleCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedCategories.includes(category) || selectedCategories.length === 0
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {selectedCategories.length === 0
              ? 'All categories will be included'
              : `${selectedCategories.length} category selected`}
          </p>
        </div>

        {/* JSON Specific Options */}
        {format === 'json' && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeMetadata}
                onChange={e => setIncludeMetadata(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Include metadata</span>
            </label>
            <p className="text-xs text-gray-500 mt-1 ml-6">
              Adds export date, record count, and total amount to the JSON file
            </p>
          </div>
        )}

        {/* Preview Toggle */}
        <div>
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <span>{showPreview ? '▼' : '▶'}</span>
            <span>{showPreview ? 'Hide' : 'Show'} Data Preview ({preview.recordCount} records)</span>
          </button>
        </div>

        {/* Preview Table */}
        {showPreview && (
          <div className="border border-gray-200 rounded-lg overflow-hidden max-h-80 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Date</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Category</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Description</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-700">Amount</th>
                </tr>
              </thead>
              <tbody>
                {preview.expenses.length > 0 ? (
                  preview.expenses.map((expense, index) => (
                    <tr key={expense.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-4 py-2 text-gray-900">{formatDate(expense.date)}</td>
                      <td className="px-4 py-2">
                        <span className="inline-block px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                          {expense.category}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-gray-700">{expense.description}</td>
                      <td className="px-4 py-2 text-right font-semibold text-gray-900">
                        {formatCurrency(expense.amount)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                      No expenses match the selected filters
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Error Message */}
        {exportError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <div className="font-semibold text-red-900">Export Failed</div>
              <div className="text-sm text-red-700 mt-1">{exportError}</div>
            </div>
          </div>
        )}

        {/* Success Message */}
        {exportSuccess && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
            <span className="text-2xl">✅</span>
            <div>
              <div className="font-semibold text-green-900">Export Successful!</div>
              <div className="text-sm text-green-700 mt-1">Your file has been downloaded</div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
          <Button variant="ghost" onClick={onClose} disabled={isExporting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleExport}
            disabled={isExporting || preview.recordCount === 0}
          >
            {isExporting ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <span>Exporting...</span>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <span>📥</span>
                <span>Export {format.toUpperCase()}</span>
              </span>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
