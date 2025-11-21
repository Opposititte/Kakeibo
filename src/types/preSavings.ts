export interface PreSavingsFolder {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface PreSavingsEntry {
  id: string;
  folderId: string;
  transactionId?: string;
  amount: number;
  note?: string;
  createdAt: string;
}

export interface PreSavingsState {
  folders: PreSavingsFolder[];
  entries: PreSavingsEntry[];
}
