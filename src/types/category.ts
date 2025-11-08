export interface Category {
  id: string;
  name: string;
  budgetLimit?: number;
  color?: string;
  type: 'income' | 'expense';
  isDefault: boolean;
}

export interface AllocationCategoryState {
  id: string;
  name: string;
  balance: number;
  color: string;
}
