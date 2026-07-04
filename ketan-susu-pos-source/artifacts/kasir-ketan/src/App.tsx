import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { Toaster } from "sonner";
import { ThemeProvider } from "next-themes";
import { AppProvider, useAppContext } from "@/context/AppContext";
import { lazy, Suspense, useEffect } from "react";

const Login = lazy(() => import("@/pages/login"));
const Dashboard = lazy(() => import("@/pages/dashboard"));
const Cashier = lazy(() => import("@/pages/cashier"));
const History = lazy(() => import("@/pages/history"));
const Settings = lazy(() => import("@/pages/settings"));
const MenuPage = lazy(() => import("@/pages/menu"));
const InventoryPage = lazy(() => import("@/pages/inventory"));
const ExpensesPage = lazy(() => import("@/pages/expenses"));
const ReportsPage = lazy(() => import("@/pages/reports"));
const BackupPage = lazy(() => import("@/pages/backup"));
const NotFound = lazy(() => import("@/pages/not-found"));

function ProtectedRoute({ component: Component, ...rest }: { component: React.ComponentType<any>; [key: string]: any }) {
  const { isLoggedIn } = useAppContext();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoggedIn) setLocation("/login");
  }, [isLoggedIn, setLocation]);

  if (!isLoggedIn) return null;
  return <Component {...rest} />;
}

function Router() {
  const { isLoggedIn } = useAppContext();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (location === "/" || location === "") {
      setLocation(isLoggedIn ? "/dashboard" : "/login");
    }
  }, [location, isLoggedIn, setLocation]);

  return (
    <Suspense fallback={
      <div className="min-h-dvh bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <Switch>
        <Route path="/login" component={Login} />
        <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
        <Route path="/cashier"><ProtectedRoute component={Cashier} /></Route>
        <Route path="/history"><ProtectedRoute component={History} /></Route>
        <Route path="/settings"><ProtectedRoute component={Settings} /></Route>
        <Route path="/menu"><ProtectedRoute component={MenuPage} /></Route>
        <Route path="/inventory"><ProtectedRoute component={InventoryPage} /></Route>
        <Route path="/expenses"><ProtectedRoute component={ExpensesPage} /></Route>
        <Route path="/reports"><ProtectedRoute component={ReportsPage} /></Route>
        <Route path="/backup"><ProtectedRoute component={BackupPage} /></Route>
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <AppProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster position="top-center" richColors />
      </AppProvider>
    </ThemeProvider>
  );
}

export default App;
