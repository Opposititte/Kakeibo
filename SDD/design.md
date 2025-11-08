# Design Document

## Overview

The House-wage application is a mobile-first household budget tracking system designed for iPhone XS. The application provides an intuitive interface for recording monthly income and expenses, managing financial allocations (savings, investment, pension), and viewing financial summaries. The design prioritizes ease of use on mobile devices with touch-friendly interfaces and clear visual feedback.

## Architecture

### Technology Stack
- **Frontend**: React with TypeScript (for web deployment with mobile-responsive design)
- **State Management**: React Context API with useReducer for local state management
- **Storage**: localStorage for local data persistence (with IndexedDB fallback)
- **UI Framework**: Tailwind CSS + Headless UI for responsive mobile-first design
- **Navigation**: React Router for client-side routing
- **Build Tool**: Vite for fast development and optimized builds
- **Deployment**: Vercel or Netlify for continuous deployment
- **Version Control**: GitHub for source code management and CI/CD integration

### Application Structure
```
house-wage-app/
├── public/             # Static assets and PWA manifest
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Main application pages/screens
│   ├── services/       # Data management and business logic
│   ├── utils/          # Helper functions and constants
│   ├── types/          # TypeScript type definitions
│   ├── hooks/          # Custom React hooks
│   └── styles/         # Global styles and Tailwind config
├── .github/
│   └── workflows/      # GitHub Actions for CI/CD
├── vercel.json         # Vercel deployment configuration
├── netlify.toml        # Netlify deployment configuration (alternative)
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## Components and Interfaces

### Core Data Models

#### Transaction
```typescript
interface Transaction {
  id: string;
  amount: number;          // Positive for income, negative for expenses
  description: string;
  category: string;
  date: Date;
  month: string;          // Format: "2025-01"
  type: 'income' | 'expense' | 'allocation';
  isRecurring?: boolean;   // For recurring transactions
  recurringId?: string;    // Link to recurring transaction template
}
```

#### MonthlyBalance
```typescript
interface MonthlyBalance {
  month: string;          // Format: "2025-01"
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  transactions: Transaction[];
  budgetStatus: BudgetStatus;
}
```

#### CategoryBalance
```typescript
interface CategoryBalance {
  savings: number;
  investment: number;
  pension: number;
}
```

#### CustomCategory
```typescript
interface CustomCategory {
  id: string;
  name: string;
  budgetLimit?: number;    // Monthly budget limit
  color?: string;          // UI color for category
  isDefault: boolean;      // System vs user-created
}
```

#### BudgetStatus
```typescript
interface BudgetStatus {
  monthlyBudget?: number;
  totalSpent: number;
  remainingBudget: number;
  isOverBudget: boolean;
  categoryBudgets: CategoryBudgetStatus[];
}
```

#### CategoryBudgetStatus
```typescript
interface CategoryBudgetStatus {
  categoryId: string;
  budgetLimit: number;
  spent: number;
  remaining: number;
  isOverBudget: boolean;
}
```

#### RecurringTransaction
```typescript
interface RecurringTransaction {
  id: string;
  amount: number;
  description: string;
  category: string;
  frequency: 'weekly' | 'monthly' | 'yearly';
  nextDueDate: Date;
  isActive: boolean;
}
```

#### FinancialGoal
```typescript
interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: Date;
  category: 'savings' | 'investment' | 'pension' | 'general';
  isCompleted: boolean;
}
```

#### SplitTransaction
```typescript
interface SplitTransaction {
  id: string;
  totalAmount: number;
  description: string;
  date: Date;
  month: string;
  splitItems: SplitItem[];
}

interface SplitItem {
  categoryId: string;
  amount: number;
  description?: string;
}
```

#### TransferTransaction
```typescript
interface TransferTransaction {
  id: string;
  amount: number;
  fromAccount: string;
  toAccount: string;
  description: string;
  date: Date;
  month: string;
  type: 'transfer';
}
```

#### Asset
```typescript
interface Asset {
  id: string;
  name: string;
  type: 'cash' | 'bank' | 'investment' | 'property' | 'e_money' | 'prepaid' | 'other';
  subType?: ElectronicMoneyType;
  currentValue: number;
  lastUpdated: Date;
  history: AssetValueHistory[];
  isActive: boolean;
  autoSync?: boolean; // For future API integration
}

interface AssetValueHistory {
  date: Date;
  value: number;
}

type ElectronicMoneyType = 
  | 'suica' | 'pasmo' | 'icoca' | 'manaca' // 交通系IC
  | 'paypay' | 'line_pay' | 'd_payment' | 'au_pay' | 'rakuten_pay' // QR決済
  | 'nanaco' | 'waon' | 'edy' | 't_money' // 電子マネー
  | 'amazon_gift' | 'itunes' | 'google_play' // ギフトカード
  | 'other_prepaid';
```

#### Liability
```typescript
interface Liability {
  id: string;
  name: string;
  type: 'loan' | 'credit_card' | 'mortgage' | 'other';
  currentBalance: number;
  interestRate?: number;
  minimumPayment?: number;
  lastUpdated: Date;
  history: LiabilityHistory[];
}

interface LiabilityHistory {
  date: Date;
  balance: number;
}
```

#### NetWorth
```typescript
interface NetWorth {
  date: Date;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  assets: Asset[];
  liabilities: Liability[];
}
```

#### Subscription
```typescript
interface Subscription {
  id: string;
  name: string;
  cost: number;
  billingCycle: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  nextRenewalDate: Date;
  category: string;
  isActive: boolean;
  reminderDays: number; // Days before renewal to remind
}
```

#### BudgetCarryOver
```typescript
interface BudgetCarryOver {
  month: string; // Format: "2025-01"
  categoryCarryOvers: CategoryCarryOver[];
  totalCarryOver: number;
}

interface CategoryCarryOver {
  categoryId: string;
  unusedAmount: number;
  carriedToNextMonth: boolean;
}
```

#### OperationHistory
```typescript
interface OperationHistory {
  id: string;
  timestamp: Date;
  operation: 'create' | 'update' | 'delete';
  entityType: 'transaction' | 'budget' | 'category' | 'goal';
  entityId: string;
  previousState?: any;
  newState?: any;
  canUndo: boolean;
}
```

### Screen Components

#### 1. Home Screen (メイン画面)
- **Purpose**: Display current month's balance and quick action buttons
- **Layout**: 
  - Header with current month and total balance (large, prominent display)
  - Quick add buttons for income/expense
  - Recent transactions list (last 5 transactions)
  - Bottom navigation tabs

#### 2. Transaction Entry Screen (取引入力画面)
- **Purpose**: Add new income or expense entries
- **Layout**:
  - Amount input (large numeric keypad)
  - Description text field
  - Category selection (dropdown or picker)
  - Income allocation options (savings %, investment %, pension %)
  - Save/Cancel buttons

#### 3. Monthly View Screen (月別表示画面)
- **Purpose**: View detailed monthly transactions and summary
- **Layout**:
  - Month selector (swipe or picker)
  - Monthly summary card (income, expenses, balance)
  - Transaction list with running totals
  - Filter/search functionality

#### 4. Account Balances Screen (口座残高画面)
- **Purpose**: View and update all account balances (bank, cash, e-money)
- **Layout**:
  - Total assets summary card
  - Individual account balance cards with last updated timestamps
  - Quick "Update All Balances" button
  - Balance change indicators (+/- from last update)
  - Gentle reminder for outdated balances (optional)

#### 5. Category Balances Screen (カテゴリ残高画面)
- **Purpose**: View savings, investment, and pension balances
- **Layout**:
  - Three balance cards (savings, investment, pension)
  - Historical chart/graph (optional)
  - Add/withdraw buttons for each category

#### 5. Budget Management Screen (予算管理画面)
- **Purpose**: Set and monitor budgets for categories and monthly spending
- **Layout**:
  - Monthly budget setting card
  - Category budget list with progress bars
  - Budget alerts and warnings
  - Add/edit custom categories

#### 6. Reports Screen (レポート画面)
- **Purpose**: View financial analytics and charts
- **Layout**:
  - Monthly income vs expenses chart
  - Category spending pie chart
  - Savings progress line chart
  - Time period selector

#### 7. Recurring Transactions Screen (定期取引画面)
- **Purpose**: Manage recurring income and expenses
- **Layout**:
  - List of active recurring transactions
  - Add new recurring transaction
  - Edit/delete existing recurring items

#### 8. Goals Screen (目標画面)
- **Purpose**: Set and track financial goals
- **Layout**:
  - Goal progress cards with percentage completion
  - Add new goal functionality
  - Goal achievement celebrations

#### 9. Search Screen (検索画面)
- **Purpose**: Search and filter transaction history
- **Layout**:
  - Search input field
  - Filter options (date range, category, amount)
  - Search results list

#### 10. Settings Screen (設定画面)
- **Purpose**: App configuration and data management
- **Layout**:
  - Default allocation percentages
  - Category management
  - Budget settings
  - App preferences

### Navigation Structure
```
Bottom Tab Navigation:
├── Home (ホーム)
├── Add Transaction (追加)
├── Monthly View (月別)
├── Reports (レポート)
└── More (その他)
    ├── Categories (カテゴリ)
    ├── Budget (予算)
    ├── Recurring (定期)
    ├── Goals (目標)
    ├── Search (検索)
    └── Settings (設定)
```

## Data Models

### Storage Schema
```typescript
// localStorage keys
const STORAGE_KEYS = {
  TRANSACTIONS: 'house_wage_transactions',
  MONTHLY_BALANCES: 'house_wage_monthly_balances',
  CATEGORY_BALANCES: 'house_wage_category_balances',
  USER_SETTINGS: 'house_wage_settings',
  CUSTOM_CATEGORIES: 'house_wage_custom_categories',
  RECURRING_TRANSACTIONS: 'house_wage_recurring_transactions',
  FINANCIAL_GOALS: 'house_wage_financial_goals',
  ASSETS: 'house_wage_assets',
  LIABILITIES: 'house_wage_liabilities',
  NET_WORTH_HISTORY: 'house_wage_net_worth_history',
  SUBSCRIPTIONS: 'house_wage_subscriptions',
  BUDGET_CARRYOVERS: 'house_wage_budget_carryovers',
  OPERATION_HISTORY: 'house_wage_operation_history',
  SPLIT_TRANSACTIONS: 'house_wage_split_transactions',
  TRANSFER_TRANSACTIONS: 'house_wage_transfer_transactions'
};
```

### Deployment Configuration

#### Vercel Deployment
```json
// vercel.json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install",
  "devCommand": "npm run dev"
}
```

#### Netlify Deployment
```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

#### GitHub Actions CI/CD
```yaml
# .github/workflows/deploy.yml
name: Deploy to Vercel
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: npm run build
      - run: npm run test
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

### Business Logic Services

#### TransactionService
- `addTransaction(transaction: Transaction): Promise<void>`
- `updateTransaction(id: string, updates: Partial<Transaction>): Promise<void>`
- `deleteTransaction(id: string): Promise<void>`
- `getTransactionsByMonth(month: string): Promise<Transaction[]>`

#### BalanceService
- `calculateMonthlyBalance(month: string): Promise<MonthlyBalance>`
- `updateCategoryBalances(allocation: CategoryAllocation): Promise<void>`
- `getCategoryBalances(): Promise<CategoryBalance>`

#### AllocationService
- `processIncomeAllocation(amount: number, allocations: AllocationPercentages): Transaction[]`
- `validateAllocationPercentages(allocations: AllocationPercentages): boolean`

## Error Handling

### Input Validation
- Amount validation: Must be numeric, non-zero
- Allocation validation: Total percentages cannot exceed 100%
- Date validation: Must be valid date format
- Description validation: Required field, minimum length

### Error States
- Network connectivity issues (future consideration)
- Storage quota exceeded
- Invalid data format
- Calculation errors

### User Feedback
- Toast notifications for successful operations
- Error alerts with clear messages
- Loading indicators for async operations
- Confirmation dialogs for destructive actions

## Testing Strategy

### Unit Testing
- Business logic functions (calculations, validations)
- Data transformation utilities
- Service layer methods

### Integration Testing
- AsyncStorage operations
- Screen navigation flows
- Data persistence and retrieval

### User Interface Testing
- Component rendering
- User interaction flows
- Responsive design on iPhone XS dimensions

### Manual Testing Scenarios
1. Add income with automatic allocation to savings/investment/pension
2. Add expense and verify monthly balance calculation
3. Navigate between months and verify data persistence
4. Edit/delete transactions and verify balance recalculation
5. Test app behavior with no data (empty state)

## Mobile-First Web Design Considerations

### Responsive Design
- Mobile-first approach with breakpoints for tablet and desktop
- Touch-friendly interface optimized for iPhone XS (375px width)
- Progressive Web App (PWA) capabilities for app-like experience
- Offline functionality with service worker caching

### Cross-Platform Compatibility
- Responsive design that works on iPhone, Android, tablet, and desktop
- Touch and mouse interaction support
- Modern browser compatibility (Chrome, Safari, Firefox, Edge)
- Accessibility features (ARIA labels, keyboard navigation, screen readers)

### Performance Optimization
- Lazy loading for large transaction lists
- Efficient re-rendering with React.memo and useMemo
- Optimized localStorage operations with compression
- Code splitting for faster initial load times
- Service worker for offline caching and performance

### PWA Features
```json
// public/manifest.json
{
  "name": "House Wage - 家計簿アプリ",
  "short_name": "House Wage",
  "description": "Monthly household budget tracking application",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#3b82f6",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```