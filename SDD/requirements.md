# Requirements Document

## Introduction

The House-wage feature is a monthly household budget tracking system that allows users to record income and expenses, automatically calculate monthly balances, and manage savings, investment, and pension allocations. The system provides a continuous running total for each month, helping users understand their financial position and manage different financial categories.

## Requirements

### Requirement 1

**User Story:** As a user, I want to record monthly income and expenses with automatic balance calculation, so that I can track my financial position each month.

#### Acceptance Criteria

1. WHEN a user adds an income entry THEN the system SHALL record the amount, description, and date
2. WHEN a user adds an expense entry THEN the system SHALL record the negative amount, description, and date
3. WHEN any transaction is added THEN the system SHALL automatically update the monthly running total
4. WHEN viewing a month THEN the system SHALL display all transactions and the current monthly balance
5. IF a transaction amount is invalid (non-numeric) THEN the system SHALL display an error message

### Requirement 2

**User Story:** As a user, I want to allocate portions of my income to savings, investment, and pension categories, so that I can manage different financial goals.

#### Acceptance Criteria

1. WHEN recording income THEN the system SHALL provide options to allocate percentages to savings, investment, and pension
2. WHEN an allocation is made THEN the system SHALL automatically create corresponding expense entries for each category
3. WHEN viewing allocations THEN the system SHALL display current balances for savings, investment, and pension categories
4. WHEN allocation percentages exceed 100% THEN the system SHALL display an error and prevent submission
5. IF no allocation is specified THEN the system SHALL treat the full income amount as available balance

### Requirement 3

**User Story:** As a user, I want to view monthly summaries with running totals, so that I can understand my financial progress over time.

#### Acceptance Criteria

1. WHEN accessing monthly view THEN the system SHALL display all transactions for the selected month
2. WHEN viewing monthly summary THEN the system SHALL show total income, total expenses, and net balance
3. WHEN switching between months THEN the system SHALL maintain separate calculations for each month
4. WHEN viewing transaction history THEN the system SHALL display running totals as transactions are added chronologically
5. IF no transactions exist for a month THEN the system SHALL display zero balance

### Requirement 4

**User Story:** As a user, I want to categorize and edit my transactions, so that I can maintain accurate financial records.

#### Acceptance Criteria

1. WHEN adding a transaction THEN the system SHALL allow assignment of categories (e.g., "バイト", "カラオケ", "貯蓄")
2. WHEN editing a transaction THEN the system SHALL allow modification of amount, description, category, and date
3. WHEN deleting a transaction THEN the system SHALL ask for confirmation and automatically recalculate monthly totals
4. WHEN viewing transactions THEN the system SHALL display category information for easy identification
5. IF a transaction is modified THEN the system SHALL immediately update all affected monthly calculations

### Requirement 5

**User Story:** As a user, I want to track my savings, investment, and pension balances separately, so that I can monitor progress toward different financial goals.

#### Acceptance Criteria

1. WHEN allocating money to savings THEN the system SHALL maintain a separate savings balance tracker
2. WHEN allocating money to investment THEN the system SHALL maintain a separate investment balance tracker
3. WHEN allocating money to pension THEN the system SHALL maintain a separate pension balance tracker
4. WHEN viewing category balances THEN the system SHALL display cumulative totals across all months
5. WHEN money is withdrawn from any category THEN the system SHALL allow negative entries to reduce category balances

### Requirement 6

**User Story:** As a user, I want to create custom categories and set budget limits, so that I can organize my expenses according to my lifestyle and control spending.

#### Acceptance Criteria

1. WHEN creating a new category THEN the system SHALL allow custom category names and optional budget limits
2. WHEN assigning transactions to categories THEN the system SHALL display both default and custom categories
3. WHEN setting category budgets THEN the system SHALL allow monthly budget limits for each category
4. WHEN category spending approaches the budget limit THEN the system SHALL display warning indicators
5. WHEN category spending exceeds the budget limit THEN the system SHALL show alert notifications

### Requirement 7

**User Story:** As a user, I want to set monthly spending budgets with alerts, so that I can control my overall financial spending.

#### Acceptance Criteria

1. WHEN setting monthly budget THEN the system SHALL allow total monthly spending limit configuration
2. WHEN monthly spending approaches budget limit THEN the system SHALL display progress indicators
3. WHEN monthly spending exceeds budget THEN the system SHALL show prominent alert notifications
4. WHEN viewing budget status THEN the system SHALL display remaining budget amount and percentage used
5. IF no budget is set THEN the system SHALL function normally without budget constraints

### Requirement 8

**User Story:** As a user, I want to view financial reports and charts, so that I can analyze my spending patterns and financial trends.

#### Acceptance Criteria

1. WHEN accessing reports THEN the system SHALL display monthly income vs expenses charts
2. WHEN viewing category analysis THEN the system SHALL show pie charts of spending by category
3. WHEN checking savings progress THEN the system SHALL display line charts of savings, investment, and pension growth
4. WHEN selecting time periods THEN the system SHALL filter charts and reports to specified date ranges
5. WHEN no data exists for selected period THEN the system SHALL display appropriate empty state messages

### Requirement 9

**User Story:** As a user, I want to set up recurring transactions, so that I can automatically track regular income and expenses.

#### Acceptance Criteria

1. WHEN creating recurring transaction THEN the system SHALL allow frequency selection (weekly, monthly, yearly)
2. WHEN recurring transaction is due THEN the system SHALL automatically add the transaction to the current month
3. WHEN viewing recurring transactions THEN the system SHALL display list of all active recurring items
4. WHEN editing recurring transaction THEN the system SHALL allow modification of amount, category, and frequency
5. WHEN deleting recurring transaction THEN the system SHALL ask for confirmation and stop future automatic additions

### Requirement 10

**User Story:** As a user, I want to search through my transaction history, so that I can quickly find specific transactions or spending patterns.

#### Acceptance Criteria

1. WHEN using search function THEN the system SHALL allow searching by description, category, and amount
2. WHEN entering search terms THEN the system SHALL display real-time filtered results
3. WHEN searching by date range THEN the system SHALL filter transactions within specified periods
4. WHEN search returns no results THEN the system SHALL display appropriate no-results message
5. WHEN clearing search THEN the system SHALL return to full transaction list

### Requirement 11

**User Story:** As a user, I want to set financial goals and track progress, so that I can work toward specific savings and investment targets.

#### Acceptance Criteria

1. WHEN creating financial goal THEN the system SHALL allow goal name, target amount, and target date
2. WHEN viewing goals THEN the system SHALL display progress percentage and remaining amount needed
3. WHEN making transactions that contribute to goals THEN the system SHALL automatically update goal progress
4. WHEN goal deadline approaches THEN the system SHALL display reminder notifications
5. WHEN goal is achieved THEN the system SHALL show celebration notification and mark goal as completed

### Requirement 12

**User Story:** As a user, I want to carry over unused budget to the next month and allocate funds using envelope budgeting, so that I can have better control over my spending patterns.

#### Acceptance Criteria

1. WHEN a month ends with unused budget THEN the system SHALL provide option to carry over remaining amount to next month
2. WHEN setting up monthly budget THEN the system SHALL allow envelope-style allocation to different categories
3. WHEN viewing budget status THEN the system SHALL display carried-over amounts separately from current month budget
4. WHEN using envelope budgeting THEN the system SHALL prevent overspending in categories without explicit approval
5. IF carry-over is disabled THEN the system SHALL reset budgets to original amounts each month

### Requirement 13

**User Story:** As a user, I want to track subscription services and fixed costs, so that I can monitor recurring expenses and receive renewal reminders.

#### Acceptance Criteria

1. WHEN adding subscription THEN the system SHALL record service name, cost, billing cycle, and next renewal date
2. WHEN subscription renewal approaches THEN the system SHALL display reminder notifications
3. WHEN viewing fixed costs THEN the system SHALL show monthly total of all active subscriptions
4. WHEN subscription renews THEN the system SHALL automatically create transaction and update next renewal date
5. IF subscription is cancelled THEN the system SHALL stop future automatic transactions and reminders

### Requirement 14

**User Story:** As a user, I want to track my net worth including assets and liabilities, so that I can have a complete picture of my financial position.

#### Acceptance Criteria

1. WHEN adding assets THEN the system SHALL allow manual entry of cash, bank accounts, investments, property, and electronic money balances
2. WHEN adding electronic money THEN the system SHALL support common types like PayPay, Suica, nanaco, LINE Pay, and other prepaid services
3. WHEN adding liabilities THEN the system SHALL allow entry of loans, credit card debt, and other obligations
4. WHEN viewing net worth THEN the system SHALL display total assets minus total liabilities including all electronic money balances
5. WHEN updating asset/liability values THEN the system SHALL track historical changes over time
6. WHEN viewing dashboard THEN the system SHALL show net worth trend alongside budget information

### Requirement 15

**User Story:** As a user, I want to split transactions across multiple categories and record transfers between accounts, so that I can maintain accurate categorization and fund tracking.

#### Acceptance Criteria

1. WHEN creating split transaction THEN the system SHALL allow allocation of amounts across multiple categories
2. WHEN split amounts don't equal total THEN the system SHALL display error and prevent submission
3. WHEN recording transfer THEN the system SHALL create balanced entries that don't affect net balance
4. WHEN viewing split transactions THEN the system SHALL display all component parts clearly
5. WHEN editing split transaction THEN the system SHALL allow modification of individual split amounts and categories

### Requirement 16

**User Story:** As a user, I want duplicate detection and undo/redo functionality, so that I can avoid data entry errors and easily correct mistakes.

#### Acceptance Criteria

1. WHEN adding transaction THEN the system SHALL detect potential duplicates based on amount, date, and description
2. WHEN duplicate is detected THEN the system SHALL display warning and allow user to confirm or cancel
3. WHEN performing any action THEN the system SHALL provide undo functionality for the last operation
4. WHEN undo is available THEN the system SHALL display undo/redo buttons prominently
5. WHEN multiple operations are performed THEN the system SHALL maintain operation history for multiple undo/redo steps

### Requirement 17

**User Story:** As a user, I want to import/export data and have automatic backups, so that I can migrate data and protect against data loss.

#### Acceptance Criteria

1. WHEN importing CSV/TSV THEN the system SHALL provide column mapping interface for data alignment
2. WHEN exporting data THEN the system SHALL provide JSON format with version information for complete backup
3. WHEN weekly backup is due THEN the system SHALL automatically generate and download backup file
4. WHEN importing data THEN the system SHALL validate format and show preview before final import
5. IF import fails THEN the system SHALL display clear error messages and not modify existing data

### Requirement 18

**User Story:** As a user with accessibility needs, I want the application to be fully accessible and localized, so that I can use it regardless of my abilities or location.

#### Acceptance Criteria

1. WHEN navigating with keyboard THEN the system SHALL provide logical tab order and focus indicators
2. WHEN using screen readers THEN the system SHALL provide proper ARIA labels and semantic markup
3. WHEN viewing colors THEN the system SHALL use colorblind-safe palette with sufficient contrast ratios
4. WHEN displaying currency THEN the system SHALL format according to user's locale settings
5. WHEN showing dates THEN the system SHALL use localized date formats and allow format customization### 
Requirement 19

**User Story:** As a user, I want to manage electronic money and prepaid card balances, so that I can track all my digital payment methods in one place.

#### Acceptance Criteria

1. WHEN adding electronic money account THEN the system SHALL provide preset options for popular services (PayPay, Suica, nanaco, LINE Pay, etc.)
2. WHEN recording electronic money transactions THEN the system SHALL automatically update the corresponding balance
3. WHEN viewing electronic money balances THEN the system SHALL display current balance and recent transaction history
4. WHEN topping up electronic money THEN the system SHALL record both the bank withdrawal and e-money increase
5. WHEN using electronic money for purchases THEN the system SHALL deduct from e-money balance and categorize the expense
6. WHEN viewing payment method breakdown THEN the system SHALL show spending distribution across cash, cards, and e-money### 
Requirement 20

**User Story:** As a user, I want to manually update bank account and cash balances whenever I feel like it, so that I can track my total available funds without pressure of regular updates.

#### Acceptance Criteria

1. WHEN I want to update balances THEN the system SHALL provide a simple "Update Balances" screen accessible anytime
2. WHEN updating account balances THEN the system SHALL show current recorded balance and allow new balance entry
3. WHEN balance is updated THEN the system SHALL calculate and display the difference from previous balance
4. WHEN viewing total assets THEN the system SHALL sum all cash, bank accounts, and electronic money balances
5. WHEN I haven't updated balances recently THEN the system SHALL show gentle reminders but never force updates
6. WHEN viewing balance history THEN the system SHALL show when each balance was last updated with timestamps