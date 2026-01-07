# Expense Tracker

A modern, professional expense tracking web application built with Next.js 14, TypeScript, and Tailwind CSS. Track your personal finances with an intuitive interface, powerful filtering, and insightful analytics.

## Features

### Core Functionality
- **Add Expenses**: Easily add expenses with date, amount, category, and description
- **Edit Expenses**: Modify existing expenses with a user-friendly modal interface
- **Delete Expenses**: Remove expenses with confirmation dialog
- **Data Persistence**: All data stored in browser localStorage

### Dashboard & Analytics
- **Total Spending**: View your all-time spending total
- **Monthly Spending**: Track current month expenses
- **Top Category**: See which category you spend most on
- **Average Expense**: Calculate average transaction amount
- **Category Breakdown**: Visual progress bars showing spending by category

### Filtering & Search
- **Search**: Find expenses by description or category
- **Category Filter**: Filter by specific expense categories
- **Date Range**: Filter expenses between start and end dates
- **Active Filter Display**: See which filters are currently applied

### Export
- **CSV Export**: Download your expenses as a CSV file for external analysis

### Categories
- Food
- Transportation
- Entertainment
- Shopping
- Bills
- Other

## Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Hooks (useState, useEffect, useMemo)
- **Data Storage**: Browser localStorage
- **Form Validation**: Custom validation logic

## Getting Started

### Prerequisites
- Node.js 18.x or higher
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd expense-tracker-ai
```

2. Install dependencies (already done):
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

### Build for Production

To create an optimized production build:

```bash
npm run build
```

To start the production server:

```bash
npm start
```

## How to Use

### Adding an Expense

1. In the left panel, fill out the expense form:
   - **Date**: Select the date of the expense (defaults to today)
   - **Amount**: Enter the amount in dollars
   - **Category**: Choose from 6 categories
   - **Description**: Add a brief description

2. Click "Add Expense" to save

### Viewing Expenses

- All expenses are displayed in the right panel
- Expenses are sorted by date (newest first)
- Each expense shows:
  - Category icon and color
  - Description
  - Amount
  - Category badge
  - Date

### Editing an Expense

1. Click the "Edit" button on any expense
2. Modify the fields in the modal
3. Click "Update Expense" to save changes

### Deleting an Expense

1. Click the "Delete" button on any expense
2. Confirm the deletion in the dialog

### Filtering Expenses

Use the filter bar to narrow down your expense list:

- **Search**: Type keywords to search descriptions
- **Category**: Select a specific category or "All"
- **Date Range**: Set start and/or end dates
- **Clear Filters**: Reset all filters at once

### Exporting Data

1. Click "Export CSV" in the filter bar
2. A CSV file will be downloaded with all filtered expenses
3. Open in Excel, Google Sheets, or any spreadsheet application

## Project Structure

```
expense-tracker-ai/
├── app/
│   ├── globals.css          # Global styles
│   ├── layout.tsx            # Root layout with metadata
│   └── page.tsx              # Main application page
├── components/
│   ├── ui/
│   │   ├── Button.tsx        # Reusable button component
│   │   ├── Card.tsx          # Card components
│   │   ├── Input.tsx         # Input, Select, Textarea components
│   │   └── Modal.tsx         # Modal dialog component
│   ├── ExpenseForm.tsx       # Form for adding/editing expenses
│   ├── ExpenseList.tsx       # List view of expenses
│   ├── FilterBar.tsx         # Filtering and search UI
│   └── SummaryCards.tsx      # Dashboard analytics cards
├── lib/
│   ├── storage.ts            # localStorage utilities
│   └── utils.ts              # Helper functions
├── types/
│   └── expense.ts            # TypeScript type definitions
└── public/
    └── ...                   # Static assets
```

## Key Features Explained

### Form Validation
- Amount must be greater than 0
- Description is required
- Date cannot be in the future
- Real-time error display

### Responsive Design
- Mobile-friendly layout
- Adapts to tablet and desktop screens
- Touch-optimized buttons and interactions

### User Experience
- Loading state on initial load
- Empty state when no expenses exist
- Visual feedback on all interactions
- Smooth transitions and hover effects

### Data Management
- Automatic save to localStorage
- Data persists across browser sessions
- No backend required

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Performance

- Fast initial load
- Efficient filtering with useMemo
- Optimized re-renders
- No unnecessary API calls

## Testing the Application

### Testing All Features

1. **Add Multiple Expenses**: Try adding expenses in different categories with various amounts
2. **Edit Functionality**: Test editing expenses to ensure changes are saved
3. **Delete Functionality**: Test deleting expenses with the confirmation dialog
4. **Search**: Try searching for expense descriptions
5. **Category Filter**: Filter by each category
6. **Date Range Filter**: Set start and end dates to filter expenses
7. **CSV Export**: Export your expenses and verify the CSV file
8. **Responsive Design**: Resize your browser or test on mobile devices

### Sample Data to Test

Add these sample expenses to test all features:

- $15.50 - Food - "Lunch at cafe" - Today
- $45.00 - Transportation - "Gas for car" - Today
- $120.00 - Entertainment - "Concert tickets" - This week
- $89.99 - Shopping - "New shoes" - This week
- $150.00 - Bills - "Electric bill" - This month
- $25.00 - Other - "Gift for friend" - This month

## License

This project is open source and available for personal and commercial use.

---

Built with Next.js, TypeScript, and Tailwind CSS
