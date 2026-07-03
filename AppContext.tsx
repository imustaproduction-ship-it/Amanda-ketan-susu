import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { AppStorage, Expense } from "@/lib/storage";
import { Transaction, InventoryItem } from "@/lib/storage";

interface AppContextType {
  isLoggedIn: boolean;
  login: (pin: string, remember: boolean) => boolean;
  logout: () => void;
  operatorName: string;
  setOperatorName: (name: string) => void;
  cupTarget: number;
  setCupTarget: (target: number) => void;
  transactions: Transaction[];
  refreshTransactions: () => void;
  inventoryItems: InventoryItem[];
  refreshInventory: () => void;
  businessName: string;
  setBusinessName: (name: string) => void;
  businessLogo: string | null;
  setBusinessLogo: (logo: string | null) => void;
  expenses: Expense[];
  refreshExpenses: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [operatorName, setOperatorNameState] = useState("");
  const [cupTarget, setCupTargetState] = useState(100);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [businessName, setBusinessNameState] = useState("");
  const [businessLogo, setBusinessLogoState] = useState<string | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    // Init state from storage
    const remember = AppStorage.getRememberLogin();
    const loggedIn = AppStorage.getIsLoggedIn();
    if (remember && loggedIn) {
      setIsLoggedIn(true);
    } else {
      AppStorage.setIsLoggedIn(false);
    }
    
    setOperatorNameState(AppStorage.getOperatorName());
    setCupTargetState(AppStorage.getCupTarget());
    setTransactions(AppStorage.getTransactions());
    setInventoryItems(AppStorage.getInventoryItems());
    setBusinessNameState(AppStorage.getBusinessName());
    setBusinessLogoState(AppStorage.getBusinessLogo());
    setExpenses(AppStorage.getExpenses());
  }, []);

  const login = (pin: string, remember: boolean) => {
    const correctPin = AppStorage.getPin();
    if (pin === correctPin) {
      setIsLoggedIn(true);
      AppStorage.setIsLoggedIn(true);
      AppStorage.setRememberLogin(remember);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsLoggedIn(false);
    AppStorage.setIsLoggedIn(false);
    AppStorage.setRememberLogin(false);
  };

  const setOperatorName = (name: string) => {
    AppStorage.setOperatorName(name);
    setOperatorNameState(name);
  };

  const setCupTarget = (target: number) => {
    AppStorage.setCupTarget(target);
    setCupTargetState(target);
  };

  const refreshTransactions = () => {
    setTransactions(AppStorage.getTransactions());
  };

  const refreshInventory = () => {
    setInventoryItems(AppStorage.getInventoryItems());
  };

  const refreshExpenses = () => {
    setExpenses(AppStorage.getExpenses());
  };

  const setBusinessName = (name: string) => {
    AppStorage.setBusinessName(name);
    setBusinessNameState(name);
  };

  const setBusinessLogo = (logo: string | null) => {
    AppStorage.setBusinessLogo(logo);
    setBusinessLogoState(logo);
  };

  return (
    <AppContext.Provider
      value={{
        isLoggedIn,
        login,
        logout,
        operatorName,
        setOperatorName,
        cupTarget,
        setCupTarget,
        transactions,
        refreshTransactions,
        inventoryItems,
        refreshInventory,
        businessName,
        setBusinessName,
        businessLogo,
        setBusinessLogo,
        expenses,
        refreshExpenses,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}