import type { AllocationPercentages } from './balance';

export interface UserSettings {
  currency: string;
  locale: string;
  defaultAllocationPercentages: AllocationPercentages;
  monthlyBudget?: number;
  autoEnableAllocations: boolean;
  theme: 'dark' | 'light';
}
