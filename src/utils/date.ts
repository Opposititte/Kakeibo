import { format, parseISO } from 'date-fns';

export const MONTH_FORMAT = 'yyyy-MM';
export const DISPLAY_DATE_FORMAT = 'yyyy/MM/dd';

export const getMonthKey = (date: Date | string): string => {
  const value = typeof date === 'string' ? new Date(date) : date;
  return format(value, MONTH_FORMAT);
};

export const formatDisplayDate = (date: Date | string): string => {
  const value = typeof date === 'string' ? new Date(date) : date;
  return format(value, DISPLAY_DATE_FORMAT);
};

export const parseDateInput = (value: string): Date => {
  return parseISO(value);
};

export const startOfMonth = (monthKey: string): Date => {
  const [year, month] = monthKey.split('-').map((part) => Number(part));
  return new Date(year, month - 1, 1);
};
