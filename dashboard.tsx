import { useMemo, useState, useEffect } from "react";
import { Link } from "wouter";
import { useAppContext } from "@/context/AppContext";
import { AppStorage } from "@/lib/storage";
import { formatRupiah, formatDate } from "@/lib/utils";
import { Layout } from "@/components/Layout";
import { ShoppingCart, Clock, Package, BookOpen, AlertTriangle, TrendingUp, AlertCircle, Receipt, BarChart2, DollarSign, CupSoda } from "lucide-react";

function useLiveClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function getShiftName(now: Date): string {
  const h = now.getHours();
  const morningStart = parseInt(AppStorage.getMorningShiftStart().split(":")[0]);
  const morningEnd = parseInt(AppStorage.getMorningShiftEnd().split(":")[0]);
  const eveningStart = parseInt(AppStorage.getEveningShiftStart().split(":")[0]);
  const eveningEnd = parseInt(AppStorage.getEveningShiftEnd().split(":")[0]);
  if (h >= morningStart && h < morningEnd) return `Pagi (${AppStorage.getMorningShiftStart()} - ${AppStorage.getMorningShiftEnd()})`;
  if (h >= eveningStart && h < eveningEnd) return `Malam (${AppStorage.getEveningShiftStart()} - ${AppStorage.getEveningShiftEnd()})`;
  return "Siang";
}

function getGreeting(now: Date): string {
  const h = now.getHours();
  if (h < 12) return "Selamat pagi";
  if (h < 15) return "Selamat siang";
  if (h < 18) return "Selamat sore";
  return "Selamat malam";
}

export default function Dashboard() {
  const { operatorName, cupTarget, transactions, inventoryItems, expenses, businessName, businessLogo } = useAppContext();
  const now = useLiveClock();

  const todayStats = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const todayTxs = transactions.filter(tx => tx.date.startsWith(today));
    const todayExpenses = expenses.filter(e => e.date.startsWith(today));

    let revenue = 0;
    let cups = 0;
    todayTxs.forEach(tx => {
      revenue += tx.total;
      tx.items.forEach(item => { cups += item.quantity; });
    });

    const totalExpense = todayExpenses.reduce((s, e) => s + e.amount, 0);
    return { revenue, count: todayTxs.length, cups, expense: totalExpense, profit: revenue - totalExpense };
  }, [transactions, expenses]);

  const targetProgress = Math.min((todayStats.cups / cupTarget) * 100, 100);
  const cupItem = inventoryItems.find(i => i.id === "inv7");
  const lowStockItems = inventoryItems.filter(i => i.currentStock <= i.minStock);

  const bestSellers = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const counts: Record<string, { name: string; quantity: number }> = {};
    transactions.filter(tx => tx.date.startsWith(today)).forEach(tx => {
      tx.items.forEach(item => {
        if (!counts[item.menuItem.id]) counts[item.menuItem.id] = { name: item.menuItem.name, quantity: 0 };
        counts[item.menuItem.id].quantity += item.quantity;
      });
    });
    return Object.values(counts).sort((a, b) => b.quantity - a.quantity).slice(0, 3);
  }, [transactions]);

  const timeStr = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const dateStr = formatDate(now.toISOString().split("T")[0]);

  return (
    <Layout>
      {/* Hero header */}
      <div className="bg-primary px-5 pt-10 pb-24 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-10 translate-x-10" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-8 -translate-x-8" />

        <div className="flex items-start justify-between relative">
          <div className="flex-1">
            <p className="text-accent text-xs font-semibold uppercase tracking-widest mb-1">{dateStr}</p>
            <h1 className="text-2xl font-bold mb-0.5">{getGreeting(now)},</h1>
            <p className="text-accent text-lg font-bold">{operatorName}</p>
            <div className="mt-4 flex items-center gap-2 text-sm text-white/70 bg-white/10 w-fit px-3 py-1.5 rounded-full">
              <Clock size={14} />
              <span>Shift {getShiftName(now)}</span>
            </div>
          </div>
          {businessLogo ? (
            <img src={businessLogo} alt="Logo" className="w-16 h-16 rounded-2xl object-cover border-2 border-accent/50 shrink-0" />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-accent/20 flex items-center justify-center shrink-0 border-2 border-accent/30">
              <span className="text-accent font-bold text-xl">{businessName.charAt(0)}</span>
            </div>
          )}
        </div>

        {/* Live clock */}
        <div className="mt-4 text-4xl font-bold tabular-nums tracking-tight text-accent">
          {timeStr}
        </div>
      </div>

      <div className="px-4 -mt-16 flex-1 flex flex-col gap-4 pb-8">
        {/* Revenue card */}
        <div className="bg-white dark:bg-card rounded-2xl shadow-xl border border-border p-5">
          <p className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">Pendapatan Hari Ini</p>
          <h2 className="text-3xl font-bold text-primary dark:text-foreground mb-4">{formatRupiah(todayStats.revenue)}</h2>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Transaksi", value: todayStats.count, icon: Receipt, color: "text-primary dark:text-foreground" },
              { label: "Gelas Terjual", value: todayStats.cups, icon: CupSoda, color: "text-primary dark:text-foreground" },
              { label: "Pengeluaran", value: formatRupiah(todayStats.expense), icon: DollarSign, color: "text-destructive" },
              { label: "Est. Laba", value: formatRupiah(todayStats.profit), icon: TrendingUp, color: todayStats.profit >= 0 ? "text-green-600" : "text-destructive" },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-secondary rounded-xl p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <Icon size={14} className="text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
                <p className={`font-bold text-lg leading-none ${color}`}>{value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Cup target progress */}
        <div className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-5">
          <div className="flex justify-between items-end mb-3">
            <p className="text-sm font-semibold text-primary dark:text-foreground">Target Gelas Harian</p>
            <p className="text-sm font-bold text-accent">{todayStats.cups}<span className="text-muted-foreground font-normal"> / {cupTarget}</span></p>
          </div>
          <div className="h-3 w-full bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${targetProgress}%` }}
            />
          </div>
          {targetProgress >= 100 && (
            <p className="text-xs text-accent font-semibold mt-2">🎉 Target tercapai!</p>
          )}
        </div>

        {/* Cup stock */}
        {cupItem && (
          <div className={`rounded-2xl shadow-sm border p-4 flex justify-between items-center ${cupItem.currentStock <= cupItem.minStock ? "bg-destructive/10 border-destructive/20" : "bg-white dark:bg-card border-border"}`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${cupItem.currentStock <= cupItem.minStock ? "bg-destructive/20" : "bg-secondary"}`}>
                <Package size={20} className={cupItem.currentStock <= cupItem.minStock ? "text-destructive" : "text-primary dark:text-foreground"} />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Sisa Stok Cup</p>
                <p className={`font-bold text-lg ${cupItem.currentStock <= cupItem.minStock ? "text-destructive" : "text-primary dark:text-foreground"}`}>
                  {cupItem.currentStock} <span className="text-sm font-normal">pcs</span>
                </p>
              </div>
            </div>
            {cupItem.currentStock <= cupItem.minStock && <AlertTriangle size={22} className="text-destructive" />}
          </div>
        )}

        {/* Low stock alerts */}
        {lowStockItems.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-amber-600 mb-3">
              <AlertCircle size={18} />
              <h3 className="font-bold text-sm">Stok Menipis ({lowStockItems.length} item)</h3>
            </div>
            <div className="space-y-1.5">
              {lowStockItems.map(item => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">{item.name}</span>
                  <span className="font-bold text-amber-600">{item.currentStock} {item.unit}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Best sellers */}
        <div className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-accent" />
            <h3 className="font-bold text-primary dark:text-foreground">Menu Terlaris Hari Ini</h3>
          </div>
          {bestSellers.length > 0 ? (
            <div className="space-y-3">
              {bestSellers.map((item, index) => (
                <div key={item.name} className="flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${index === 0 ? "bg-accent text-primary" : "bg-secondary text-primary dark:text-foreground"}`}>
                    {index + 1}
                  </div>
                  <p className="flex-1 text-sm font-medium text-primary dark:text-foreground">{item.name}</p>
                  <p className="font-bold text-sm text-accent">{item.quantity} porsi</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">Belum ada transaksi hari ini</p>
          )}
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-3 gap-3 mt-2">
          {[
            { href: "/cashier", label: "Kasir", icon: ShoppingCart, primary: true },
            { href: "/history", label: "Riwayat", icon: Clock, primary: false },
            { href: "/menu", label: "Menu", icon: BookOpen, primary: false },
            { href: "/inventory", label: "Inventori", icon: Package, primary: false },
            { href: "/expenses", label: "Pengeluaran", icon: Receipt, primary: false },
            { href: "/reports", label: "Laporan", icon: BarChart2, primary: false },
          ].map(({ href, label, icon: Icon, primary }) => (
            <Link
              key={href}
              href={href}
              className={`rounded-2xl p-4 flex flex-col items-center justify-center gap-2 active:scale-95 transition-transform shadow-sm ${primary ? "bg-primary text-white col-span-1" : "bg-white dark:bg-card border border-border text-primary dark:text-foreground"}`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${primary ? "bg-accent text-primary" : "bg-secondary text-primary dark:text-foreground"}`}>
                <Icon size={20} />
              </div>
              <span className="font-semibold text-xs">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
}
