export interface Account {
  id: string;
  name: string;
  balance: number;
  institution?: string;
  currency: string;
  includeInTotals: boolean;
  updatedAt: string;
  createdAt: string;
}
