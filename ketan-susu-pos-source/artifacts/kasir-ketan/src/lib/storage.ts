export interface MenuItem {
  id: string;
  name: string;
  price: number;
  isActive: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Transaction {
  id: string;
  orderNumber: string;
  date: string;
  items: CartItem[];
  total: number;
  paymentMethod: "tunai" | "qris" | "transfer";
  amountPaid?: number;
  change?: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  currentStock: number;
  minStock: number;
}

export interface StockHistory {
  id: string;
  inventoryItemId: string;
  type: "add" | "reduce" | "auto";
  amount: number;
  note: string;
  date: string;
}

export interface RecipeIngredient {
  inventoryItemId: string;
  amount: number;
}

export interface Recipe {
  menuItemId: string;
  ingredients: RecipeIngredient[];
}

export type ExpenseCategory =
  | "Bahan Baku" | "Beras Ketan" | "Susu Kental Manis" | "Keju" | "Milo"
  | "Srundeng" | "Mentega" | "Cup" | "Sendok" | "Stiker" | "Tisu"
  | "Gas" | "Arang" | "Transportasi" | "Lain-lain";

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Bahan Baku", "Beras Ketan", "Susu Kental Manis", "Keju", "Milo",
  "Srundeng", "Mentega", "Cup", "Sendok", "Stiker", "Tisu",
  "Gas", "Arang", "Transportasi", "Lain-lain",
];

export interface Expense {
  id: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  date: string;
}

const DEFAULT_MENU: MenuItem[] = [
  { id: "1", name: "Ketan Susu Original", price: 8000, isActive: true },
  { id: "2", name: "Ketan Srundeng", price: 8000, isActive: true },
  { id: "3", name: "Ketan Susu Milo", price: 9000, isActive: true },
  { id: "4", name: "Ketan Susu Srundeng", price: 10000, isActive: true },
  { id: "5", name: "Ketan Susu Keju", price: 10000, isActive: true },
  { id: "6", name: "Ketan Susu Keju Srundeng", price: 15000, isActive: true },
  { id: "7", name: "Ketan Susu Keju Milo", price: 15000, isActive: true },
];

const DEFAULT_INVENTORY: InventoryItem[] = [
  { id: "inv1", name: "Ketan", unit: "porsi", currentStock: 50, minStock: 10 },
  { id: "inv2", name: "Susu Kental Manis", unit: "sdm", currentStock: 50, minStock: 10 },
  { id: "inv3", name: "Keju", unit: "lembar", currentStock: 50, minStock: 10 },
  { id: "inv4", name: "Milo", unit: "sdm", currentStock: 50, minStock: 10 },
  { id: "inv5", name: "Srundeng", unit: "sdm", currentStock: 50, minStock: 10 },
  { id: "inv6", name: "Mentega", unit: "sdm", currentStock: 50, minStock: 10 },
  { id: "inv7", name: "Cup", unit: "pcs", currentStock: 50, minStock: 10 },
  { id: "inv8", name: "Sendok", unit: "pcs", currentStock: 50, minStock: 10 },
  { id: "inv9", name: "Stiker", unit: "lembar", currentStock: 50, minStock: 10 },
  { id: "inv10", name: "Tisu", unit: "lembar", currentStock: 50, minStock: 10 },
];

const DEFAULT_RECIPES: Recipe[] = [
  { menuItemId: "1", ingredients: [{ inventoryItemId: "inv1", amount: 1 }, { inventoryItemId: "inv2", amount: 2 }, { inventoryItemId: "inv6", amount: 1 }, { inventoryItemId: "inv7", amount: 1 }, { inventoryItemId: "inv8", amount: 1 }, { inventoryItemId: "inv9", amount: 1 }, { inventoryItemId: "inv10", amount: 1 }] },
  { menuItemId: "2", ingredients: [{ inventoryItemId: "inv1", amount: 1 }, { inventoryItemId: "inv5", amount: 2 }, { inventoryItemId: "inv6", amount: 1 }, { inventoryItemId: "inv7", amount: 1 }, { inventoryItemId: "inv8", amount: 1 }, { inventoryItemId: "inv9", amount: 1 }, { inventoryItemId: "inv10", amount: 1 }] },
  { menuItemId: "3", ingredients: [{ inventoryItemId: "inv1", amount: 1 }, { inventoryItemId: "inv2", amount: 2 }, { inventoryItemId: "inv4", amount: 2 }, { inventoryItemId: "inv6", amount: 1 }, { inventoryItemId: "inv7", amount: 1 }, { inventoryItemId: "inv8", amount: 1 }, { inventoryItemId: "inv9", amount: 1 }, { inventoryItemId: "inv10", amount: 1 }] },
  { menuItemId: "4", ingredients: [{ inventoryItemId: "inv1", amount: 1 }, { inventoryItemId: "inv2", amount: 2 }, { inventoryItemId: "inv5", amount: 2 }, { inventoryItemId: "inv6", amount: 1 }, { inventoryItemId: "inv7", amount: 1 }, { inventoryItemId: "inv8", amount: 1 }, { inventoryItemId: "inv9", amount: 1 }, { inventoryItemId: "inv10", amount: 1 }] },
  { menuItemId: "5", ingredients: [{ inventoryItemId: "inv1", amount: 1 }, { inventoryItemId: "inv2", amount: 2 }, { inventoryItemId: "inv3", amount: 1 }, { inventoryItemId: "inv6", amount: 1 }, { inventoryItemId: "inv7", amount: 1 }, { inventoryItemId: "inv8", amount: 1 }, { inventoryItemId: "inv9", amount: 1 }, { inventoryItemId: "inv10", amount: 1 }] },
  { menuItemId: "6", ingredients: [{ inventoryItemId: "inv1", amount: 1 }, { inventoryItemId: "inv2", amount: 2 }, { inventoryItemId: "inv3", amount: 1 }, { inventoryItemId: "inv5", amount: 2 }, { inventoryItemId: "inv6", amount: 1 }, { inventoryItemId: "inv7", amount: 1 }, { inventoryItemId: "inv8", amount: 1 }, { inventoryItemId: "inv9", amount: 1 }, { inventoryItemId: "inv10", amount: 1 }] },
  { menuItemId: "7", ingredients: [{ inventoryItemId: "inv1", amount: 1 }, { inventoryItemId: "inv2", amount: 2 }, { inventoryItemId: "inv3", amount: 1 }, { inventoryItemId: "inv4", amount: 2 }, { inventoryItemId: "inv6", amount: 1 }, { inventoryItemId: "inv7", amount: 1 }, { inventoryItemId: "inv8", amount: 1 }, { inventoryItemId: "inv9", amount: 1 }, { inventoryItemId: "inv10", amount: 1 }] },
];

export const storage = {
  get(key: string, defaultValue: unknown) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : defaultValue;
    } catch {
      return defaultValue;
    }
  },
  set(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error("Error saving to localStorage", e);
    }
  },
  remove(key: string) {
    localStorage.removeItem(key);
  },
};

export const AppStorage = {
  getPin: () => storage.get("kasir_pin", "123456") as string,
  setPin: (pin: string) => storage.set("kasir_pin", pin),

  getOperatorName: () => storage.get("kasir_operator_name", "Admin") as string,
  setOperatorName: (name: string) => storage.set("kasir_operator_name", name),

  getCupTarget: () => storage.get("kasir_cup_target", 100) as number,
  setCupTarget: (target: number) => storage.set("kasir_cup_target", target),

  getRememberLogin: () => storage.get("kasir_remember_login", false) as boolean,
  setRememberLogin: (val: boolean) => storage.set("kasir_remember_login", val),

  getIsLoggedIn: () => storage.get("kasir_is_logged_in", false) as boolean,
  setIsLoggedIn: (val: boolean) => storage.set("kasir_is_logged_in", val),

  getMenuItems: (): MenuItem[] => {
    const items = storage.get("kasir_menu_items", null);
    if (!items) {
      storage.set("kasir_menu_items", DEFAULT_MENU);
      return DEFAULT_MENU;
    }
    return items as MenuItem[];
  },
  setMenuItems: (items: MenuItem[]) => storage.set("kasir_menu_items", items),

  getTransactions: (): Transaction[] => storage.get("kasir_transactions", []) as Transaction[],
  addTransaction: (transaction: Transaction) => {
    const txs = AppStorage.getTransactions();
    txs.push(transaction);
    storage.set("kasir_transactions", txs);
  },

  getOrderCounter: (dateStr: string) => {
    const key = `kasir_order_counter_${dateStr}`;
    return storage.get(key, 1) as number;
  },
  incrementOrderCounter: (dateStr: string) => {
    const key = `kasir_order_counter_${dateStr}`;
    const current = storage.get(key, 1) as number;
    storage.set(key, current + 1);
  },

  clearAllData: () => {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("kasir_")) keysToRemove.push(key);
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
  },

  getInventoryItems: (): InventoryItem[] => {
    const items = storage.get("kasir_inventory", null);
    if (!items) { storage.set("kasir_inventory", DEFAULT_INVENTORY); return DEFAULT_INVENTORY; }
    return items as InventoryItem[];
  },
  setInventoryItems: (items: InventoryItem[]) => storage.set("kasir_inventory", items),

  getStockHistory: (): StockHistory[] => storage.get("kasir_stock_history", []) as StockHistory[],
  addStockHistory: (entry: StockHistory) => {
    const history = AppStorage.getStockHistory();
    history.unshift(entry);
    if (history.length > 500) history.length = 500;
    storage.set("kasir_stock_history", history);
  },

  getRecipes: (): Recipe[] => {
    const recipes = storage.get("kasir_recipes", null);
    if (!recipes) { storage.set("kasir_recipes", DEFAULT_RECIPES); return DEFAULT_RECIPES; }
    return recipes as Recipe[];
  },
  setRecipes: (recipes: Recipe[]) => storage.set("kasir_recipes", recipes),

  getBusinessName: () => storage.get("kasir_business_name", "Kasir Ketan Susu Amanda") as string,
  setBusinessName: (name: string) => storage.set("kasir_business_name", name),
  getBusinessLogo: (): string | null => storage.get("kasir_business_logo", null) as string | null,
  setBusinessLogo: (base64: string | null) => storage.set("kasir_business_logo", base64),

  deductStockForTransaction: (items: CartItem[]) => {
    const inventory = AppStorage.getInventoryItems();
    const recipes = AppStorage.getRecipes();

    items.forEach(cartItem => {
      const recipe = recipes.find(r => r.menuItemId === cartItem.menuItem.id);
      if (!recipe) return;

      recipe.ingredients.forEach(ingredient => {
        const invItem = inventory.find(i => i.id === ingredient.inventoryItemId);
        if (!invItem) return;
        const deductAmount = ingredient.amount * cartItem.quantity;
        invItem.currentStock = Math.max(0, invItem.currentStock - deductAmount);

        AppStorage.addStockHistory({
          id: crypto.randomUUID(),
          inventoryItemId: ingredient.inventoryItemId,
          type: "auto",
          amount: deductAmount,
          note: `Otomatis: ${cartItem.menuItem.name} x${cartItem.quantity}`,
          date: new Date().toISOString(),
        });
      });
    });

    AppStorage.setInventoryItems(inventory);
  },

  getExpenses: (): Expense[] => storage.get("kasir_expenses", []) as Expense[],
  addExpense: (expense: Expense) => {
    const expenses = AppStorage.getExpenses();
    expenses.push(expense);
    storage.set("kasir_expenses", expenses);
  },
  updateExpense: (expense: Expense) => {
    const expenses = AppStorage.getExpenses().map(e => e.id === expense.id ? expense : e);
    storage.set("kasir_expenses", expenses);
  },
  deleteExpense: (id: string) => {
    const expenses = AppStorage.getExpenses().filter(e => e.id !== id);
    storage.set("kasir_expenses", expenses);
  },

  getDeletedTransactions: (): Transaction[] => storage.get("kasir_deleted_transactions", []) as Transaction[],
  softDeleteTransaction: (id: string) => {
    const txs = AppStorage.getTransactions();
    const tx = txs.find(t => t.id === id);
    if (!tx) return;
    storage.set("kasir_transactions", txs.filter(t => t.id !== id));
    const deleted = AppStorage.getDeletedTransactions();
    deleted.unshift(tx);
    storage.set("kasir_deleted_transactions", deleted);
  },
  restoreTransaction: (id: string) => {
    const deleted = AppStorage.getDeletedTransactions();
    const tx = deleted.find(t => t.id === id);
    if (!tx) return;
    storage.set("kasir_deleted_transactions", deleted.filter(t => t.id !== id));
    AppStorage.addTransaction(tx);
  },

  getOwnerName: () => storage.get("kasir_owner_name", "") as string,
  setOwnerName: (v: string) => storage.set("kasir_owner_name", v),
  getPhone: () => storage.get("kasir_phone", "") as string,
  setPhone: (v: string) => storage.set("kasir_phone", v),
  getAddress: () => storage.get("kasir_address", "") as string,
  setAddress: (v: string) => storage.set("kasir_address", v),
  getMorningShiftStart: () => storage.get("kasir_morning_shift_start", "06:00") as string,
  setMorningShiftStart: (v: string) => storage.set("kasir_morning_shift_start", v),
  getMorningShiftEnd: () => storage.get("kasir_morning_shift_end", "09:00") as string,
  setMorningShiftEnd: (v: string) => storage.set("kasir_morning_shift_end", v),
  getEveningShiftStart: () => storage.get("kasir_evening_shift_start", "16:00") as string,
  setEveningShiftStart: (v: string) => storage.set("kasir_evening_shift_start", v),
  getEveningShiftEnd: () => storage.get("kasir_evening_shift_end", "23:00") as string,
  setEveningShiftEnd: (v: string) => storage.set("kasir_evening_shift_end", v),

  exportAllData: () => {
    const data: Record<string, unknown> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("kasir_")) {
        try { data[key] = JSON.parse(localStorage.getItem(key)!); } catch { data[key] = localStorage.getItem(key); }
      }
    }
    return data;
  },
  importAllData: (data: Record<string, unknown>) => {
    Object.entries(data).forEach(([key, value]) => {
      if (key.startsWith("kasir_")) storage.set(key, value);
    });
  },
};
