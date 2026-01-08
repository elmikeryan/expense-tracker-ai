# 📊 Test Data Guide

## Overview

This directory contains test expense data to help you explore and test all the export features across the three different versions.

## Files

- **`test-expenses.json`** - 50 realistic expense records
- **`load-test-data.html`** - Interactive loader page
- **This guide** - Instructions for loading the data

## Test Data Highlights

### 📈 Statistics
- **50 total expenses**
- **$5,247.42 total amount**
- **6 categories** covered
- **4 months** of data (Oct 2025 - Jan 2026)

### 🏷️ Category Breakdown
- 🍔 **Food**: 10 expenses ($584.63)
- 🚗 **Transportation**: 8 expenses ($339.24)
- 🎬 **Entertainment**: 8 expenses ($746.45)
- 🛍️ **Shopping**: 8 expenses ($1,168.48)
- 📄 **Bills**: 7 expenses ($1,492.99)
- 📦 **Other**: 9 expenses ($91.73)

### 💡 Perfect For Testing
- Date range filtering (multiple months)
- Category filtering (all 6 categories)
- Search functionality (varied descriptions)
- Export previews (enough data to look realistic)
- Templates (Tax Report, Monthly Summary, etc.)
- Cloud exports (substantial dataset)
- History tracking (multiple export attempts)

## 🚀 Quick Start - Method 1: Loader Page

**Easiest method!**

1. Start your Next.js dev server:
   ```bash
   npm run dev
   ```

2. Navigate to the loader page:
   ```
   http://localhost:3000/load-test-data.html
   ```

3. Click "**Load Test Data**" button

4. Page will auto-reload with test data loaded!

## 🔧 Method 2: Browser Console

If the loader page doesn't work:

1. Start your dev server and open the app:
   ```
   http://localhost:3000
   ```

2. Open browser DevTools:
   - **Chrome/Edge**: Press `F12` or `Cmd+Option+I` (Mac) / `Ctrl+Shift+I` (Windows)
   - **Firefox**: Press `F12` or `Cmd+Option+K` (Mac) / `Ctrl+Shift+K` (Windows)
   - **Safari**: Press `Cmd+Option+C`

3. Go to the **Console** tab

4. Paste and run this command:
   ```javascript
   fetch('/test-expenses.json')
     .then(r => r.json())
     .then(data => {
       localStorage.setItem('expense-tracker-data', JSON.stringify(data));
       console.log(`✅ Loaded ${data.length} expenses!`);
       location.reload();
     })
     .catch(err => console.error('❌ Error:', err));
   ```

5. Press Enter - the page will reload with test data!

## 📝 Method 3: Manual localStorage

If you're comfortable with DevTools:

1. Open DevTools → **Application** tab (Chrome) or **Storage** tab (Firefox)

2. Find **Local Storage** → `http://localhost:3000`

3. Look for key: `expense-tracker-data`

4. Copy the entire contents of `test-expenses.json`

5. Paste into the value field

6. Refresh the page

## 🧪 Testing Each Version

### Version 1 (Simple CSV)
- Switch to branch: `feature-data-export-v1`
- Click "Export CSV" button
- Verify CSV downloads with all 50 records

### Version 2 (Advanced Local)
- Switch to branch: `feature-data-export-v2`
- Click "Export CSV" button to open modal
- Test different formats (CSV, JSON, PDF)
- Try date range filtering
- Test category filtering
- Use the preview feature
- Customize filenames

### Version 3 (Cloud-Native)
- Switch to branch: `feature-data-export-v3`
- Click "Export CSV" button to open Cloud Hub
- **Quick Export Tab**: Try each template
- **Cloud Services Tab**: Test service connections
- **Share Tab**: Generate shareable links and QR codes
- **History Tab**: View export history
- **Automation Tab**: Create scheduled exports

## 🎯 Recommended Testing Scenarios

### Scenario 1: Tax Preparation
1. Open V3 Cloud Export Hub
2. Go to **Quick Export** tab
3. Click "**Tax Report**" template
4. Export creates PDF for tax filing

### Scenario 2: Monthly Review
1. Use V2 Advanced Modal
2. Set date range: Last month
3. Enable preview
4. Export as PDF

### Scenario 3: Team Sharing
1. Open V3 Cloud Export Hub
2. Go to **Share** tab
3. Generate shareable link
4. View QR code (can scan with phone)

### Scenario 4: Category Analysis
1. Use V2 or V3
2. Select specific categories (Food, Transportation)
3. Set date range (Last quarter)
4. Export and review spending patterns

### Scenario 5: Automation Setup
1. Open V3 Cloud Export Hub
2. Go to **Automation** tab
3. Choose template: Monthly Summary
4. Set frequency: Monthly
5. Select destination: Email or Google Drive

## 🔄 Clearing Test Data

### Quick Clear (Using Loader Page)
1. Go to `http://localhost:3000/load-test-data.html`
2. Click "**Clear All Data**" button

### Manual Clear (Console)
```javascript
localStorage.removeItem('expense-tracker-data');
location.reload();
```

### DevTools Clear
1. DevTools → Application/Storage tab
2. Local Storage → `http://localhost:3000`
3. Right-click `expense-tracker-data` → Delete
4. Refresh page

## 📋 Sample Expenses Included

Here are some interesting entries to look for:

- **Largest**: $450.00 - Monthly rent payment
- **Smallest**: $8.99 - Car wash
- **Most Recent**: January 2026 expenses
- **Food variety**: Groceries, restaurants, delivery, coffee shops
- **Transportation**: Uber, gas, parking, subway pass, taxi
- **Bills**: Electric, internet, cell phone, rent, insurance
- **Fun stuff**: Concert tickets, gym membership, video games, movies

## 💡 Pro Tips

1. **Test Filtering**: Try filtering by "Food" category to see all 10 food expenses

2. **Date Range Testing**:
   - Filter Oct 2025 only
   - Filter Nov-Dec 2025
   - Filter "Last Month" (January 2026)

3. **Search Testing**: Try searching for:
   - "coffee" (finds coffee shop expenses)
   - "uber" (finds ride-sharing)
   - "grocery" (finds shopping trips)
   - "bill" (finds recurring bills)

4. **Export Comparisons**: Export the same data in all three versions to see the differences

5. **Performance Testing**: With 50 records, you can test how the app handles moderate amounts of data

## 🐛 Troubleshooting

### Problem: "Failed to fetch test data"
**Solution**: Make sure your Next.js dev server is running (`npm run dev`)

### Problem: Data not showing after reload
**Solution**: Check DevTools Console for errors, verify localStorage has the data

### Problem: Load button doesn't work
**Solution**: Use Method 2 (Browser Console) instead

### Problem: Too much/too little data
**Solution**: You can manually edit `test-expenses.json` to add or remove entries

## 🎨 Customizing Test Data

Want to create your own test scenarios?

1. Open `test-expenses.json` in your editor
2. Add/remove/modify expenses
3. Make sure each expense has:
   - `id`: Unique identifier
   - `date`: YYYY-MM-DD format
   - `amount`: Number (no $)
   - `category`: One of: Food, Transportation, Entertainment, Shopping, Bills, Other
   - `description`: String
   - `createdAt`: ISO timestamp

4. Save and reload using any method above

## 📚 What to Test

### ✅ Basic Features
- [ ] Load test data successfully
- [ ] See all 50 expenses in the list
- [ ] Verify total amount shows correctly
- [ ] Check category breakdown in summary

### ✅ V1 Features (Simple)
- [ ] Click export button
- [ ] Download CSV file
- [ ] Open CSV in spreadsheet app
- [ ] Verify all data present

### ✅ V2 Features (Advanced)
- [ ] Open export modal
- [ ] Switch between formats
- [ ] Apply date filters
- [ ] Select categories
- [ ] Preview data
- [ ] Customize filename
- [ ] Export each format

### ✅ V3 Features (Cloud)
- [ ] Test each template
- [ ] Connect/disconnect services
- [ ] Generate shareable link
- [ ] View QR code
- [ ] Check export history
- [ ] Create automation schedule
- [ ] Send test email export
- [ ] Create Google Sheet

## 🎉 Have Fun Testing!

With 50 diverse expenses spanning multiple months and all categories, you have everything you need to thoroughly test all three export implementations. Try different scenarios, compare the experiences, and see which approach you prefer!

---

**Need more data?** Duplicate entries in the JSON file or use the app's "Add Expense" form to create custom test cases.
