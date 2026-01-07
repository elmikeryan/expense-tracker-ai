'use client';

import React, { useState } from 'react';
import { Category, ExpenseFormData } from '@/types/expense';
import { Input, Select, Textarea } from './ui/Input';
import { Button } from './ui/Button';

interface ExpenseFormProps {
  onSubmit: (data: ExpenseFormData) => void;
  initialData?: ExpenseFormData;
  submitLabel?: string;
}

const categories: Category[] = ['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Other'];

export const ExpenseForm: React.FC<ExpenseFormProps> = ({
  onSubmit,
  initialData,
  submitLabel = 'Add Expense',
}) => {
  const [formData, setFormData] = useState<ExpenseFormData>(
    initialData || {
      date: new Date().toISOString().split('T')[0],
      amount: '',
      category: 'Food',
      description: '',
    }
  );

  const [errors, setErrors] = useState<Partial<Record<keyof ExpenseFormData, string>>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ExpenseFormData, string>> = {};

    if (!formData.date) {
      newErrors.date = 'Date is required';
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit(formData);
      if (!initialData) {
        setFormData({
          date: new Date().toISOString().split('T')[0],
          amount: '',
          category: 'Food',
          description: '',
        });
      }
    }
  };

  const handleChange = (field: keyof ExpenseFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        type="date"
        label="Date"
        value={formData.date}
        onChange={e => handleChange('date', e.target.value)}
        error={errors.date}
        max={new Date().toISOString().split('T')[0]}
      />

      <Input
        type="number"
        label="Amount ($)"
        value={formData.amount}
        onChange={e => handleChange('amount', e.target.value)}
        error={errors.amount}
        placeholder="0.00"
        step="0.01"
        min="0"
      />

      <Select
        label="Category"
        value={formData.category}
        onChange={e => handleChange('category', e.target.value)}
        options={categories.map(cat => ({ value: cat, label: cat }))}
      />

      <Textarea
        label="Description"
        value={formData.description}
        onChange={e => handleChange('description', e.target.value)}
        error={errors.description}
        placeholder="Enter expense description..."
        rows={3}
      />

      <Button type="submit" className="w-full">
        {submitLabel}
      </Button>
    </form>
  );
};
