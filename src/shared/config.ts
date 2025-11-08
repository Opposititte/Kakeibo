import { DEFAULT_ALLOCATION_PERCENTAGES, DEFAULT_CURRENCY, DEFAULT_LOCALE } from './constants';
import type { AllocationPercentages } from '../types';

export interface AppConfig {
  appName: string;
  defaultCurrency: string;
  defaultLocale: string;
  defaultAllocations: AllocationPercentages;
  defaultAutoEnableAllocations: boolean;
}

export const appConfig: AppConfig = Object.freeze({
  appName: 'House Wage',
  defaultCurrency: DEFAULT_CURRENCY,
  defaultLocale: DEFAULT_LOCALE,
  defaultAllocations: DEFAULT_ALLOCATION_PERCENTAGES,
  defaultAutoEnableAllocations: true
});
