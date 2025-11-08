# Implementation Plan

- [ ] 1. Set up React web project structure and core dependencies

  - Initialize Vite + React + TypeScript project
  - Install and configure required dependencies (React Router, Tailwind CSS, Headless UI)
  - Set up project folder structure according to design specifications
  - Configure mobile-first responsive design settings
  - _Requirements: All requirements (foundation)_

- [ ] 2. Implement core data models and TypeScript interfaces

  - Create Transaction, MonthlyBalance, and CategoryBalance interfaces
  - Define storage key constants and data validation schemas
  - Implement utility functions for date formatting and month calculations
  - Create type definitions for allocation percentages and user settings
  - _Requirements: 1.1, 1.3, 2.1, 5.1_

- [ ] 3. Create data persistence layer with localStorage

  - Implement storage service for saving and retrieving transactions using localStorage
  - Create methods for monthly balance data persistence with JSON serialization
  - Implement category balance storage and retrieval with data compression
  - Add error handling for storage operations and quota management
  - Write unit tests for storage operations
  - _Requirements: 1.3, 3.1, 3.3, 5.1, 5.5_

- [ ] 4. Implement business logic services
- [ ] 4.1 Create TransactionService with CRUD operations

  - Implement addTransaction, updateTransaction, deleteTransaction methods
  - Create getTransactionsByMonth method with proper filtering
  - Add transaction validation logic
  - Write unit tests for transaction operations
  - _Requirements: 1.1, 1.2, 4.2, 4.3_

- [ ] 4.2 Implement BalanceService for automatic calculations

  - Create calculateMonthlyBalance method with running totals
  - Implement updateCategoryBalances for savings/investment/pension tracking
  - Add getCategoryBalances method for category balance retrieval
  - Write unit tests for balance calculations
  - _Requirements: 1.3, 3.2, 5.1, 5.2, 5.3, 5.4_

- [ ] 4.3 Create AllocationService for income distribution

  - Implement processIncomeAllocation method for automatic percentage-based allocation
  - Create validateAllocationPercentages method with 100% limit validation
  - Add logic to generate allocation transactions automatically
  - Write unit tests for allocation calculations and validation
  - _Requirements: 2.1, 2.2, 2.4_

- [ ] 5. Build core UI components and navigation
- [ ] 5.1 Set up React Navigation with bottom tab structure

  - Configure bottom tab navigator with 5 main screens
  - Implement navigation between Home, Add Transaction, Monthly View, Categories, Settings
  - Add proper screen headers and navigation styling for iOS
  - Test navigation flow on iPhone XS simulator
  - _Requirements: All requirements (navigation foundation)_

- [ ] 5.2 Create reusable UI components

  - Build TransactionCard component for displaying individual transactions
  - Create BalanceCard component for showing monthly and category balances
  - Implement AmountInput component with numeric keypad
  - Build CategoryPicker component for transaction categorization
  - Add proper styling for iPhone XS screen dimensions and safe areas
  - _Requirements: 1.4, 3.1, 4.1, 4.4_

- [ ] 6. Implement Home Screen functionality

  - Create Home screen layout with current month balance display
  - Add recent transactions list (last 5 transactions)
  - Implement quick action buttons for adding income/expense
  - Add real-time balance updates when transactions are added
  - Test touch interactions and responsive design
  - _Requirements: 1.3, 1.4, 3.1, 3.2_

- [ ] 7. Build Transaction Entry Screen
- [ ] 7.1 Create transaction input form

  - Implement amount input with large numeric keypad interface
  - Add description text field with proper keyboard handling
  - Create category selection dropdown/picker
  - Add date picker with default to current date
  - _Requirements: 1.1, 4.1, 4.4_

- [ ] 7.2 Implement income allocation functionality

  - Add percentage input fields for savings, investment, pension allocation
  - Implement real-time calculation preview showing allocation amounts
  - Add validation to ensure total allocation doesn't exceed 100%
  - Create automatic generation of allocation transactions
  - _Requirements: 2.1, 2.2, 2.4, 2.5_

- [ ] 7.3 Add transaction submission and validation

  - Implement form validation with error message display
  - Add transaction save functionality with automatic balance updates
  - Create success feedback and navigation back to home screen
  - Add error handling for invalid inputs
  - _Requirements: 1.1, 1.2, 1.5, 4.2_

- [ ] 8. Create Monthly View Screen

  - Implement month selector with swipe navigation between months
  - Display monthly summary card with total income, expenses, and net balance
  - Create transaction list with chronological ordering and running totals
  - Add filter functionality for transaction categories
  - Implement empty state display when no transactions exist
  - _Requirements: 3.1, 3.2, 3.3, 3.5, 4.4_

- [ ] 9. Build Category Balances Screen

  - Create three balance cards for savings, investment, and pension
  - Display cumulative balances across all months
  - Add functionality to withdraw money from categories (negative entries)
  - Implement balance history tracking
  - Create visual indicators for balance changes
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ] 10. Implement transaction editing and deletion

  - Add edit functionality accessible from transaction lists
  - Create edit form pre-populated with existing transaction data
  - Implement delete functionality with confirmation dialog
  - Add automatic recalculation of monthly and category balances after edits
  - Test data consistency after edit/delete operations
  - _Requirements: 4.1, 4.2, 4.3, 4.5_

- [ ] 11. Create Settings Screen and user preferences

  - Implement default allocation percentage settings
  - Add data export functionality for backup purposes
  - Create app preferences for currency display and date formats
  - Add data reset/clear functionality with confirmation
  - _Requirements: 2.5 (default allocations)_

- [ ] 12. Add comprehensive error handling and user feedback

  - Implement toast notifications for successful operations
  - Create error alert dialogs with clear, user-friendly messages
  - Add loading indicators for async storage operations
  - Implement proper error boundaries for crash prevention
  - Test error scenarios and edge cases
  - _Requirements: 1.5, 2.4, 4.5_

- [ ] 13. Optimize for iPhone XS and iOS-specific features

  - Implement proper safe area handling for notch and home indicator
  - Add haptic feedback for user interactions
  - Optimize touch target sizes for mobile interaction
  - Test app performance with large datasets
  - Implement memory management for efficient operation
  - _Requirements: All requirements (mobile optimization)_

- [ ] 14. Implement budget management functionality
- [ ] 14.1 Create budget setting and tracking system

  - Implement monthly budget setting with validation
  - Create category budget management with custom categories
  - Add budget progress calculation and display
  - Build budget alert system for overspending warnings
  - _Requirements: 6.1, 6.3, 7.1, 7.2, 7.3_

- [ ] 14.2 Build custom category management

  - Implement custom category creation and editing
  - Add category budget limit setting functionality
  - Create category color and icon selection
  - Build category deletion with transaction reassignment
  - _Requirements: 6.1, 6.2, 6.4, 6.5_

- [ ] 15. Create financial reports and analytics
- [ ] 15.1 Implement chart and graph components

  - Build monthly income vs expenses bar chart
  - Create category spending pie chart with interactive segments
  - Implement savings progress line chart over time
  - Add time period selector for filtering chart data
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [ ] 15.2 Build reports screen with data visualization

  - Create reports screen layout with multiple chart types
  - Implement data aggregation for chart generation
  - Add export functionality for reports
  - Handle empty state when no data exists for selected periods
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ] 16. Implement recurring transactions system
- [ ] 16.1 Create recurring transaction management

  - Build recurring transaction creation form with frequency options
  - Implement automatic transaction generation based on schedule
  - Create recurring transaction list and management interface
  - Add edit and delete functionality for recurring items
  - _Requirements: 9.1, 9.3, 9.4, 9.5_

- [ ] 16.2 Add automatic recurring transaction processing

  - Implement background processing for due recurring transactions
  - Create notification system for upcoming recurring transactions
  - Add logic to handle missed recurring transactions
  - Build recurring transaction history tracking
  - _Requirements: 9.2, 9.3, 9.4_

- [ ] 17. Build search and filtering functionality

  - Implement transaction search by description, category, and amount
  - Create real-time search with instant results filtering
  - Add advanced filtering options (date range, amount range, category)
  - Build search history and saved search functionality
  - Handle search result display and empty states
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [ ] 18. Implement financial goals system
- [ ] 18.1 Create goal setting and tracking

  - Build financial goal creation form with target amounts and dates
  - Implement goal progress calculation based on category transactions
  - Create goal progress visualization with percentage completion
  - Add goal deadline reminders and notifications
  - _Requirements: 11.1, 11.2, 11.3, 11.4_

- [ ] 18.2 Build goal achievement and management

  - Implement goal completion detection and celebration
  - Create goal editing and deletion functionality
  - Add goal category linking to savings/investment/pension
  - Build goal history and achievement tracking
  - _Requirements: 11.2, 11.3, 11.5_

- [ ] 19. Enhance navigation and user experience

  - Update bottom tab navigation to include Reports tab
  - Create "More" tab with secondary features (Budget, Goals, Search, etc.)
  - Implement smooth transitions between screens
  - Add proper loading states and error handling for all new features
  - _Requirements: All new requirements (navigation foundation)_

- [ ] 20. Add comprehensive notifications and alerts

  - Implement budget overspending alerts with customizable thresholds
  - Create goal deadline reminder notifications
  - Add recurring transaction due notifications
  - Build notification settings and preferences
  - _Requirements: 6.5, 7.3, 9.2, 11.4_

- [ ] 21. Set up GitHub repository and version control

  - Initialize Git repository and create GitHub repository
  - Set up proper .gitignore file for React/Node.js project
  - Create initial commit with project structure
  - Set up branch protection rules and development workflow
  - Create README.md with project documentation and setup instructions
  - _Requirements: All requirements (version control foundation)_

- [ ] 22. Configure deployment and CI/CD pipeline
- [ ] 22.1 Set up Vercel deployment configuration

  - Create vercel.json configuration file
  - Connect GitHub repository to Vercel project
  - Configure environment variables and build settings
  - Set up automatic deployments on main branch push
  - _Requirements: All requirements (deployment)_

- [ ] 22.2 Set up GitHub Actions for CI/CD

  - Create GitHub Actions workflow for automated testing
  - Configure build and test pipeline on pull requests
  - Set up automatic deployment to Vercel on successful builds
  - Add code quality checks and linting to pipeline
  - _Requirements: All requirements (continuous integration)_

- [ ] 22.3 Configure Progressive Web App (PWA) features

  - Create web app manifest for installable app experience
  - Implement service worker for offline functionality
  - Add app icons and splash screens for mobile devices
  - Configure caching strategies for optimal performance
  - _Requirements: All requirements (PWA functionality)_

- [ ] 23. Optimize for production deployment

  - Configure build optimization and code splitting
  - Implement lazy loading for better performance
  - Set up error tracking and monitoring (optional)
  - Configure HTTPS and security headers
  - Test deployment on multiple devices and browsers
  - _Requirements: All requirements (production optimization)_

- [ ] 24. Write integration tests and perform end-to-end testing
  - Create integration tests for complete user workflows including new features
  - Test the example scenario: バイト income → 10% savings allocation → カラオケ expense → verify +6500 円 balance
  - Test budget setting, category creation, and alert functionality
  - Test recurring transaction automation and goal tracking
  - Test search functionality and report generation
  - Test data persistence across browser sessions for all new features
  - Test PWA installation and offline functionality
  - Verify calculation accuracy across multiple months with budgets and goals
  - Test edge cases like negative balances, large numbers, and complex scenarios
  - Test deployment pipeline and production environment
  - _Requirements: All requirements (comprehensive testing)_
- [ ] 25. Implement budget carry-over and envelope budgeting
- [ ] 25.1 Create budget carry-over system

  - Implement unused budget calculation at month end
  - Create carry-over decision interface for users
  - Build envelope-style budget allocation system
  - Add carry-over tracking and display in budget views
  - _Requirements: 12.1, 12.2, 12.3, 12.5_

- [ ] 25.2 Build envelope budgeting controls

  - Implement category-wise spending limits with carry-over
  - Create overspending prevention with user override options
  - Add visual envelope budget indicators and progress bars
  - Build monthly budget reset functionality
  - _Requirements: 12.2, 12.4, 12.5_

- [ ] 26. Implement subscription tracking and fixed cost management
- [ ] 26.1 Create subscription management system

  - Build subscription entry form with billing cycle options
  - Implement automatic renewal date calculation
  - Create subscription list with renewal status indicators
  - Add subscription cost aggregation for monthly fixed costs view
  - _Requirements: 13.1, 13.3, 13.5_

- [ ] 26.2 Add subscription reminders and automation

  - Implement renewal reminder notifications with customizable timing
  - Create automatic transaction generation on subscription renewal
  - Build subscription cancellation and reactivation functionality
  - Add subscription history and cost tracking over time
  - _Requirements: 13.2, 13.4, 13.5_

- [ ] 27. Build net worth tracking system
- [ ] 27.1 Implement asset and liability management

  - Create asset entry forms for different asset types (cash, bank, investment, property, electronic money)
  - Build electronic money account setup with preset options (PayPay, Suica, nanaco, LINE Pay, etc.)
  - Build liability tracking for loans, credit cards, and other debts
  - Implement manual value update system with historical tracking
  - Create asset/liability categorization and organization
  - _Requirements: 14.1, 14.2, 14.3, 14.4, 19.1_

- [ ] 27.2 Build account balance management system

  - Create "Update Balances" screen with all accounts (bank, cash, e-money) in one place
  - Implement balance update interface showing current vs new balance with difference calculation
  - Build total assets calculation summing all account types
  - Add gentle reminder system for outdated balances (non-intrusive)
  - Create balance history tracking with timestamps and change indicators
  - _Requirements: 20.1, 20.2, 20.3, 20.4, 20.5, 20.6_

- [ ] 27.3 Build electronic money management system

  - Implement electronic money balance tracking with automatic transaction updates
  - Create e-money top-up recording (bank withdrawal + e-money increase)
  - Build e-money purchase recording (balance deduction + expense categorization)
  - Add payment method breakdown analytics (cash vs cards vs e-money)
  - Create e-money transaction history and balance reconciliation
  - _Requirements: 19.2, 19.3, 19.4, 19.5, 19.6_

- [ ] 27.4 Create net worth dashboard and analytics

  - Build net worth calculation engine (assets - liabilities) including all account balances
  - Create net worth trend visualization over time
  - Implement integrated dashboard showing budget and net worth together
  - Add net worth goal setting and progress tracking
  - Create payment method distribution charts and analytics
  - Build total liquid assets view (cash + bank + e-money) for spending power assessment
  - _Requirements: 14.4, 14.5, 14.6, 19.6, 20.4_

- [ ] 28. Implement transaction splitting and transfer functionality
- [ ] 28.1 Create split transaction system

  - Build split transaction entry interface with multiple category allocation
  - Implement split amount validation and balance checking
  - Create split transaction display and editing capabilities
  - Add split transaction search and filtering functionality
  - _Requirements: 15.1, 15.2, 15.4, 15.5_

- [ ] 28.2 Build transfer transaction system

  - Implement transfer entry form between accounts/categories
  - Create balanced transfer entries that maintain net balance accuracy
  - Build transfer transaction visualization and tracking
  - Add transfer history and account balance reconciliation
  - _Requirements: 15.3, 15.4, 15.5_

- [ ] 29. Add duplicate detection and undo/redo functionality
- [ ] 29.1 Implement duplicate detection system

  - Create duplicate detection algorithm based on amount, date, and description similarity
  - Build duplicate warning interface with user confirmation options
  - Implement smart duplicate suggestions and auto-merge capabilities
  - Add duplicate detection settings and sensitivity controls
  - _Requirements: 16.1, 16.2_

- [ ] 29.2 Create undo/redo operation system

  - Implement operation history tracking for all user actions
  - Build undo/redo functionality with multi-step support
  - Create prominent undo/redo UI controls
  - Add operation history persistence and cleanup
  - _Requirements: 16.3, 16.4, 16.5_

- [ ] 30. Build comprehensive import/export and backup system
- [ ] 30.1 Implement data import functionality

  - Create CSV/TSV import interface with column mapping
  - Build data validation and preview system before import
  - Implement error handling and partial import recovery
  - Add import history and rollback capabilities
  - _Requirements: 17.1, 17.4, 17.5_

- [ ] 30.2 Create export and automatic backup system

  - Implement comprehensive JSON export with version information
  - Build automatic weekly backup generation and download
  - Create backup scheduling and notification system
  - Add backup verification and integrity checking
  - _Requirements: 17.2, 17.3_

- [ ] 31. Implement accessibility and localization features
- [ ] 31.1 Add comprehensive accessibility support

  - Implement proper keyboard navigation with logical tab order
  - Add ARIA labels and semantic markup for screen readers
  - Create colorblind-safe color palette with high contrast ratios
  - Build focus indicators and accessibility testing tools
  - _Requirements: 18.1, 18.2, 18.3_

- [ ] 31.2 Build localization and formatting system

  - Implement currency formatting based on user locale
  - Create customizable date format system
  - Add number formatting and decimal separator localization
  - Build language support infrastructure for future expansion
  - _Requirements: 18.4, 18.5_

- [ ] 32. Write comprehensive integration tests and perform end-to-end testing
  - Create integration tests for complete user workflows including all advanced features
  - Test the example scenario: バイト income → 10% savings allocation → カラオケ expense → verify +6500 円 balance
  - Test budget carry-over, envelope budgeting, and subscription tracking workflows
  - Test net worth tracking, split transactions, and transfer functionality
  - Test duplicate detection, undo/redo, and import/export features
  - Test accessibility features with screen readers and keyboard navigation
  - Test localization and currency formatting across different locales
  - Test data persistence across browser sessions for all features
  - Test PWA installation and offline functionality with advanced features
  - Verify calculation accuracy across multiple months with all advanced features
  - Test edge cases like negative balances, large numbers, complex splits, and transfers
  - Test deployment pipeline and production environment with full feature set
  - _Requirements: All requirements (comprehensive testing)_
