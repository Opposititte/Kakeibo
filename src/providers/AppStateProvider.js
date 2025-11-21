import { jsx } from "react/jsx-runtime";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import {
  adjustCategoryBalance as adjustCategoryBalanceService,
  calculateMonthlyBalance,
  getCategoryBalances,
  transferCategoryBalance as transferCategoryBalanceService,
  updateCategoryBalances
} from "../services/balanceService";
import {
  addTransaction,
  deleteTransaction,
  updateTransaction
} from "../services/transactionService";
import {
  addAccount,
  getAccounts,
  removeAccount,
  updateAccountBalance
} from "../services/accountService";
import { processIncomeAllocation } from "../services/allocationService";
import {
  createManualPreSavingsEntry,
  createPreSavingsEntryRecord,
  createPreSavingsFolderRecord,
  loadPreSavingsState
} from "../services/preSavingsService";
import {
  appConfig,
  STORAGE_KEYS,
  loadProfileJson,
  persistProfileJson,
  clearProfileKey,
  PRE_SAVINGS_CATEGORY_ID
} from "../shared";
import { createId, getMonthKey, isValidAmount, sanitizeCurrencyCode, sanitizeLocale } from "../utils";
const DEFAULT_SETTINGS = {
  currency: appConfig.defaultCurrency,
  locale: appConfig.defaultLocale,
  defaultAllocationPercentages: { ...appConfig.defaultAllocations },
  monthlyBudget: void 0,
  autoEnableAllocations: appConfig.defaultAutoEnableAllocations,
  theme: "dark"
};
const PRE_SAVINGS_CATEGORY = {
  id: PRE_SAVINGS_CATEGORY_ID,
  name: "Pre-savings",
  type: "expense",
  isDefault: true
};
const DEFAULT_CATEGORIES = [
  { id: "income_salary", name: "Salary", type: "income", isDefault: true },
  { id: "income_bonus", name: "Bonus", type: "income", isDefault: true },
  { id: "expense_housing", name: "Housing", type: "expense", isDefault: true },
  { id: "expense_groceries", name: "Groceries", type: "expense", isDefault: true },
  { id: "expense_utilities", name: "Utilities", type: "expense", isDefault: true },
  PRE_SAVINGS_CATEGORY
];
const AppStateContext = createContext(null);
const AppActionsContext = createContext(null);
const normalizeTransactionMonth = (month, date) => month && month.length === 7 ? month : getMonthKey(date);
const ensurePreSavingsCategory = (categories) => {
  if (categories.some((category) => category.id === PRE_SAVINGS_CATEGORY_ID)) {
    return categories;
  }
  return [...categories, { ...PRE_SAVINGS_CATEGORY }];
};
const loadInitialCategories = () => {
  const stored = loadProfileJson(STORAGE_KEYS.categories, []);
  if (stored.length > 0) {
    const ensured = ensurePreSavingsCategory(stored);
    if (ensured !== stored) {
      persistProfileJson(STORAGE_KEYS.categories, ensured);
    }
    return ensured;
  }
  const defaults = DEFAULT_CATEGORIES.map((category) => ({ ...category }));
  persistProfileJson(STORAGE_KEYS.categories, defaults);
  return defaults;
};
const loadInitialSettings = () => {
  const stored = loadProfileJson(STORAGE_KEYS.userSettings, DEFAULT_SETTINGS);
  const storedAllocations = stored.defaultAllocationPercentages ? sanitizeAllocations(stored.defaultAllocationPercentages) : void 0;
  const sanitizedCurrency = sanitizeCurrencyCode(stored.currency, DEFAULT_SETTINGS.currency);
  const sanitizedLocale = sanitizeLocale(stored.locale, DEFAULT_SETTINGS.locale);
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    currency: sanitizedCurrency,
    locale: sanitizedLocale,
    defaultAllocationPercentages: storedAllocations ?? { ...DEFAULT_SETTINGS.defaultAllocationPercentages }
  };
};
const sanitizeCategoryName = (value) => value.trim();
const ensureCategoryType = (value) => {
  if (value === "income" || value === "expense") {
    return value;
  }
  throw new Error('Category type must be either "income" or "expense"');
};
const sanitizeAllocations = (allocations) => {
  return Object.entries(allocations).reduce((acc, [key, value]) => {
    const numeric = Number.isFinite(value) ? Number(value) : 0;
    acc[key] = Math.max(0, numeric);
    return acc;
  }, {});
};
const buildState = (selectedMonth, settings) => {
  return calculateMonthlyBalance(selectedMonth, { monthlyBudget: settings.monthlyBudget });
};
const AppStateProvider = ({ children }) => {
  const initialSettings = loadInitialSettings();
  const initialMonth = normalizeTransactionMonth(
    loadProfileJson(STORAGE_KEYS.selectedMonth, ""),
    (/* @__PURE__ */ new Date()).toISOString()
  );
  const resolvedInitialMonth = initialMonth.length === 7 ? initialMonth : getMonthKey(/* @__PURE__ */ new Date());
  const [selectedMonth, setSelectedMonth] = useState(resolvedInitialMonth);
  const [settings, setSettings] = useState(initialSettings);
  const [monthlyBalance, setMonthlyBalance] = useState(
    () => buildState(resolvedInitialMonth, initialSettings)
  );
  const [categoryBalances, setCategoryBalances] = useState(
    () => getCategoryBalances()
  );
  const [categories, setCategories] = useState(() => loadInitialCategories());
  const [accounts, setAccounts] = useState(() => getAccounts());
  const [preSavingsState, setPreSavingsState] = useState(
    () => loadPreSavingsState()
  );
  const { folders: preSavingsFolders, entries: preSavingsEntries } = preSavingsState;
  const applyPreSavingsStateUpdate = useCallback(
    (updater) => {
      setPreSavingsState((current) => {
        const next = updater(current);
        if (next === current) {
          return current;
        }
        persistProfileJson(STORAGE_KEYS.preSavingsLedger, next);
        return next;
      });
    },
    []
  );
  const getFolderBalance = useCallback(
    (folderId) => preSavingsEntries.filter((entry) => entry.folderId === folderId).reduce((acc, entry) => acc + entry.amount, 0),
    [preSavingsEntries]
  );
  useEffect(() => {
    persistProfileJson(STORAGE_KEYS.selectedMonth, selectedMonth);
    setMonthlyBalance(buildState(selectedMonth, settings));
  }, [selectedMonth, settings]);
  useEffect(() => {
    persistProfileJson(STORAGE_KEYS.userSettings, settings);
    clearProfileKey(STORAGE_KEYS.transactionDraft);
  }, [settings]);
  useEffect(() => {
    persistProfileJson(STORAGE_KEYS.categories, categories);
  }, [categories]);
  useEffect(() => {
    setCategoryBalances((current) => {
      const allocationKeys = Object.keys(settings.defaultAllocationPercentages ?? {});
      const allowedKeys = new Set([
        ...categories.map((category) => category.id),
        ...allocationKeys
      ]);
      const base = current ?? {};
      let changed = false;
      const next = Object.entries(base).reduce((acc, [key, value]) => {
        if (allowedKeys.has(key)) {
          acc[key] = value;
        } else {
          changed = true;
        }
        return acc;
      }, {});
      allocationKeys.forEach((key) => {
        if (!(key in next)) {
          next[key] = 0;
          changed = true;
        }
      });
      if (!changed) {
        return base;
      }
      persistProfileJson(STORAGE_KEYS.categoryBalances, next);
      return next;
    });
  }, [categories, settings.defaultAllocationPercentages]);
  const selectMonth = useCallback((month) => {
    const normalized = normalizeTransactionMonth(month, `${month}-01`);
    setSelectedMonth(normalized);
  }, []);
  const updateSettingsAction = useCallback((updates) => {
    setSettings((current) => {
      const nextCurrency = updates.currency !== void 0 ? sanitizeCurrencyCode(updates.currency, current.currency) : current.currency;
      const nextLocale = updates.locale !== void 0 ? sanitizeLocale(updates.locale, current.locale) : current.locale;
      const nextAllocations = updates.defaultAllocationPercentages !== void 0 ? sanitizeAllocations(updates.defaultAllocationPercentages) : current.defaultAllocationPercentages;
      const next = {
        ...current,
        ...updates,
        currency: nextCurrency,
        locale: nextLocale,
        defaultAllocationPercentages: nextAllocations
      };
      return next;
    });
  }, []);
  const createCategory = useCallback(
    (input) => {
      const name = sanitizeCategoryName(input.name);
      if (!name) {
        throw new Error("Category name is required");
      }
      const categoryType = ensureCategoryType(input.type);
      const duplicate = categories.some(
        (category2) => category2.name.toLowerCase() === name.toLowerCase() && category2.type === categoryType
      );
      if (duplicate) {
        throw new Error("A category with this name and type already exists");
      }
      const category = {
        id: createId("category"),
        name,
        type: categoryType,
        isDefault: false
      };
      setCategories((current) => [...current, category]);
      return category;
    },
    [categories]
  );
  const updateCategory = useCallback(
    (id, updates) => {
      const existing = categories.find((category) => category.id === id);
      if (!existing) {
        throw new Error("Category not found");
      }
      const nextName = updates.name !== void 0 ? sanitizeCategoryName(updates.name) : existing.name;
      if (!nextName) {
        throw new Error("Category name cannot be empty");
      }
      const nextType = updates.type !== void 0 ? ensureCategoryType(updates.type) : existing.type;
      const duplicate = categories.some(
        (category) => category.id !== id && category.type === nextType && category.name.toLowerCase() === nextName.toLowerCase()
      );
      if (duplicate) {
        throw new Error("A category with this name and type already exists");
      }
      const updated = {
        ...existing,
        name: nextName,
        type: nextType
      };
      setCategories(
        (current) => current.map((category) => category.id === id ? updated : category)
      );
      return updated;
    },
    [categories]
  );
  const deleteCategory = useCallback((id) => {
    setCategories((current) => current.filter((category) => category.id !== id));
  }, []);
  const refreshMonthlyBalance = useCallback(() => {
    setMonthlyBalance(buildState(selectedMonth, settings));
  }, [selectedMonth, settings]);
  const recordTransaction = useCallback(
    (input, options) => {
      const month = normalizeTransactionMonth(input.month, input.date);
      const base = {
        amount: input.amount,
        description: input.description,
        category: input.category,
        date: input.date,
        type: input.type,
        month
      };
      const created = addTransaction(base);
      if (input.type === "income" && options?.allocations?.enable) {
        const sanitizedPercentages = sanitizeAllocations(options.allocations.percentages);
        if (Object.values(sanitizedPercentages).some((value) => value > 0)) {
          const { transactions } = processIncomeAllocation(
            Math.abs(created.amount),
            sanitizedPercentages,
            { description: created.description, date: created.date, month: created.month }
          );
          transactions.forEach(({ id, createdAt, updatedAt, ...payload }) => {
            addTransaction(payload);
          });
          const balances = updateCategoryBalances(sanitizedPercentages, Math.abs(created.amount));
          setCategoryBalances(balances);
        }
      }
      refreshMonthlyBalance();
      return created;
    },
    [refreshMonthlyBalance]
  );
  const recordPreSaving = useCallback(
    ({ folderId, amount, note, date }) => {
      if (!isValidAmount(amount) || amount <= 0) {
        throw new Error("Amount must be greater than zero");
      }
      const trimmedNote = note?.trim();
      const folderExists = preSavingsFolders.some((folder) => folder.id === folderId);
      if (!folderExists) {
        throw new Error("Folder not found");
      }
      const fallbackDate = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      const transaction = recordTransaction({
        amount: -Math.abs(amount),
        description: trimmedNote || "Pre-savings",
        category: PRE_SAVINGS_CATEGORY_ID,
        date: date ?? fallbackDate,
        type: "expense"
      });
      applyPreSavingsStateUpdate((current) => ({
        folders: current.folders,
        entries: [
          ...current.entries,
          createPreSavingsEntryRecord(folderId, Math.abs(amount), transaction.id, trimmedNote)
        ]
      }));
    },
    [applyPreSavingsStateUpdate, preSavingsFolders, recordTransaction]
  );
  const movePreSavingsFunds = useCallback(
    ({ fromFolderId, toFolderId, amount, note }) => {
      if (fromFolderId === toFolderId) {
        throw new Error("Select two different folders");
      }
      if (!isValidAmount(amount) || amount <= 0) {
        throw new Error("Amount must be greater than zero");
      }
      const fromExists = preSavingsFolders.some((folder) => folder.id === fromFolderId);
      const toExists = preSavingsFolders.some((folder) => folder.id === toFolderId);
      if (!fromExists || !toExists) {
        throw new Error("Folder not found");
      }
      const available = getFolderBalance(fromFolderId);
      if (available < amount) {
        throw new Error("Insufficient funds in source folder");
      }
      const trimmedNote = note?.trim();
      applyPreSavingsStateUpdate((current) => ({
        folders: current.folders,
        entries: [
          ...current.entries,
          createManualPreSavingsEntry(fromFolderId, -Math.abs(amount), trimmedNote),
          createManualPreSavingsEntry(toFolderId, Math.abs(amount), trimmedNote)
        ]
      }));
    },
    [applyPreSavingsStateUpdate, getFolderBalance, preSavingsFolders]
  );
  const withdrawPreSavings = useCallback(
    ({ folderId, amount, note }) => {
      if (!isValidAmount(amount) || amount <= 0) {
        throw new Error("Amount must be greater than zero");
      }
      const exists = preSavingsFolders.some((folder) => folder.id === folderId);
      if (!exists) {
        throw new Error("Folder not found");
      }
      if (getFolderBalance(folderId) < amount) {
        throw new Error("Insufficient funds");
      }
      const trimmedNote = note?.trim();
      applyPreSavingsStateUpdate((current) => ({
        folders: current.folders,
        entries: [
          ...current.entries,
          createManualPreSavingsEntry(folderId, -Math.abs(amount), trimmedNote)
        ]
      }));
    },
    [applyPreSavingsStateUpdate, getFolderBalance, preSavingsFolders]
  );
  const createPreSavingsFolder = useCallback(
    (name) => {
      const trimmed = name.trim();
      if (!trimmed) {
        throw new Error("Folder name is required");
      }
      let createdFolder = null;
      applyPreSavingsStateUpdate((current) => {
        if (current.folders.some(
          (folder) => folder.name.toLowerCase() === trimmed.toLowerCase()
        )) {
          throw new Error("Folder with this name already exists");
        }
        createdFolder = createPreSavingsFolderRecord(trimmed);
        return {
          folders: [...current.folders, createdFolder],
          entries: current.entries
        };
      });
      if (!createdFolder) {
        throw new Error("Failed to create folder");
      }
      return createdFolder;
    },
    [applyPreSavingsStateUpdate]
  );
  const editTransaction = useCallback(
    (id, updates) => {
      const updated = updateTransaction(id, updates);
      applyPreSavingsStateUpdate((current) => {
        const entryIndex = current.entries.findIndex((entry) => entry.transactionId === id);
        if (entryIndex === -1) {
          return current;
        }
        if (updated.category !== PRE_SAVINGS_CATEGORY_ID) {
          const nextEntries2 = current.entries.filter((entry) => entry.transactionId !== id);
          return {
            folders: current.folders,
            entries: nextEntries2
          };
        }
        const nextEntries = current.entries.map(
          (entry) => entry.transactionId === id ? { ...entry, amount: Math.abs(updated.amount), note: updated.description ?? entry.note } : entry
        );
        return {
          folders: current.folders,
          entries: nextEntries
        };
      });
      refreshMonthlyBalance();
    },
    [applyPreSavingsStateUpdate, refreshMonthlyBalance]
  );
  const removeTransaction = useCallback(
    (id) => {
      deleteTransaction(id);
      applyPreSavingsStateUpdate((current) => {
        if (!current.entries.some((entry) => entry.transactionId === id)) {
          return current;
        }
        return {
          folders: current.folders,
          entries: current.entries.filter((entry) => entry.transactionId !== id)
        };
      });
      refreshMonthlyBalance();
    },
    [applyPreSavingsStateUpdate, refreshMonthlyBalance]
  );
  const removePreSavingsEntry = useCallback(
    (entryId) => {
      applyPreSavingsStateUpdate((current) => ({
        folders: current.folders,
        entries: current.entries.filter((entry) => entry.id !== entryId)
      }));
    },
    [applyPreSavingsStateUpdate]
  );
  const deletePreSavingsFolder = useCallback(
    (folderId) => {
      const folder = preSavingsFolders.find((item) => item.id === folderId);
      if (!folder) {
        throw new Error("Folder not found");
      }
      if (preSavingsFolders.length === 1) {
        throw new Error("At least one folder must remain");
      }
      const entriesToRemove = preSavingsEntries.filter((entry) => entry.folderId === folderId);
      entriesToRemove.forEach((entry) => {
        if (entry.transactionId) {
          removeTransaction(entry.transactionId);
        } else {
          removePreSavingsEntry(entry.id);
        }
      });
      applyPreSavingsStateUpdate((current) => ({
        folders: current.folders.filter((item) => item.id !== folderId),
        entries: current.entries.filter((entry) => entry.folderId !== folderId)
      }));
    },
    [applyPreSavingsStateUpdate, preSavingsEntries, preSavingsFolders, removePreSavingsEntry, removeTransaction]
  );
  const adjustCategoryBalance = useCallback(
    (category, delta) => {
      if (!isValidAmount(delta)) {
        throw new Error("Delta must be a non-zero number");
      }
      const balances = adjustCategoryBalanceService(category, delta);
      setCategoryBalances(balances);
      const targetCategory = categories.find((item) => item.id === category);
      const isDeposit = delta > 0;
      const absDelta = Math.abs(delta);
      const now = new Date();
      const date = now.toISOString().slice(0, 10);
      addTransaction({
        amount: isDeposit ? -absDelta : absDelta,
        description: `${isDeposit ? "Deposit" : "Withdraw"} ${targetCategory?.name ?? category}`,
        category,
        date,
        month: selectedMonth,
        type: isDeposit ? "expense" : "income"
      });
      refreshMonthlyBalance();
    },
    [categories, refreshMonthlyBalance, selectedMonth]
  );
  const transferCategoryBalance = useCallback((from, to, amount) => {
    if (!isValidAmount(amount)) {
      throw new Error("Amount must be a non-zero number");
    }
    const balances = transferCategoryBalanceService(from, to, Math.abs(amount));
    setCategoryBalances(balances);
  }, []);
  const createAccount = useCallback((input) => {
    const account = addAccount(input);
    setAccounts((current) => [...current, account]);
    return account;
  }, []);
  const updateAccountAction = useCallback((id, updates) => {
    const account = updateAccountBalance(id, updates);
    setAccounts(
      (current) => current.map((item) => item.id === id ? account : item)
    );
    return account;
  }, []);
  const deleteAccountAction = useCallback((id) => {
    removeAccount(id);
    setAccounts((current) => current.filter((account) => account.id !== id));
  }, []);
  const stateValue = useMemo(
    () => ({
      selectedMonth,
      monthlyBalance,
      categoryBalances,
      categories,
      settings,
      accounts,
      preSavingsFolders,
      preSavingsEntries
    }),
    [
      selectedMonth,
      monthlyBalance,
      categoryBalances,
      categories,
      settings,
      accounts,
      preSavingsEntries,
      preSavingsFolders
    ]
  );
  const actionsValue = useMemo(
    () => ({
      recordTransaction,
      recordPreSaving,
      movePreSavingsFunds,
      withdrawPreSavings,
      createPreSavingsFolder,
      deletePreSavingsFolder,
      removePreSavingsEntry,
      editTransaction,
      removeTransaction,
      selectMonth,
      updateSettings: updateSettingsAction,
      createCategory,
      updateCategory,
      deleteCategory,
      adjustCategoryBalance,
      transferCategoryBalance,
      createAccount,
      updateAccount: updateAccountAction,
      deleteAccount: deleteAccountAction
    }),
    [
      recordTransaction,
      recordPreSaving,
      movePreSavingsFunds,
      withdrawPreSavings,
      createPreSavingsFolder,
      deletePreSavingsFolder,
      removePreSavingsEntry,
      editTransaction,
      removeTransaction,
      selectMonth,
      updateSettingsAction,
      createCategory,
      updateCategory,
      deleteCategory,
      adjustCategoryBalance,
      transferCategoryBalance,
      createAccount,
      updateAccountAction,
      deleteAccountAction
    ]
  );
  return /* @__PURE__ */ jsx(AppStateContext.Provider, { value: stateValue, children: /* @__PURE__ */ jsx(AppActionsContext.Provider, { value: actionsValue, children }) });
};
const useAppStateContext = () => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("useAppStateContext must be used within AppStateProvider");
  }
  return context;
};
const useAppActionsContext = () => {
  const context = useContext(AppActionsContext);
  if (!context) {
    throw new Error("useAppActionsContext must be used within AppStateProvider");
  }
  return context;
};
export {
  AppStateProvider,
  useAppActionsContext,
  useAppStateContext
};
