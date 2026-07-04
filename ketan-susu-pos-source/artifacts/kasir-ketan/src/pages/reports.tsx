import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { useAppContext } from "@/context/AppContext";
import { AppStorage } from "@/lib/storage";
import { formatRupiah } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid } from "recharts";
import { TrendingUp, BarChart2, Clock, ShoppingBag, CreditCard, Wallet, Banknote } from "lucide-react";

type ReportPeriod = "daily" | "weekly" | "monthly" | "yearly";
type ReportTab = "penjualan" | "shift" | "analitik";

const COLORS = ["#D4AF37", "#111111", "#6B6B6B", "#E5E5E5"];

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-primary text-white px-3 py-2 rounded-xl text-xs shadow-xl">
        <p className="font-bold text-accent">{label}</p>
        <p>{formatRupiah(payload[0].value)}</p>
      </div>
    );
  }
  return null;
}

export default function Reports() {
  const { transactions, expenses } = useAppContext();
  const [period, setPeriod] = useState<ReportPeriod>("daily");
  const [tab, setTab] = useState<ReportTab>("penjualan");

  const periodData = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split("T")[0];

    const filtered = transactions.filter(tx => {
      const txDate = tx.date.split("T")[0];
      if (period === "daily") return txDate === todayStr;
      if (period === "weekly") return now.getTime() - new Date(txDate).getTime() < 7 * 86400000;
      if (period === "monthly") return new Date(txDate).getMonth() === now.getMonth() && new Date(txDate).getFullYear() === now.getFullYear();
      return new Date(txDate).getFullYear() === now.getFullYear();
    });

    const filteredExpenses = expenses.filter(e => {
      const eDate = e.date.split("T")[0];
      if (period === "daily") return eDate === todayStr;
      if (period === "weekly") return now.getTime() - new Date(eDate).getTime() < 7 * 86400000;
      if (period === "monthly") return new Date(eDate).getMonth() === now.getMonth() && new Date(eDate).getFullYear() === now.getFullYear();
      return new Date(eDate).getFullYear() === now.getFullYear();
    });

    const revenue = filtered.reduce((s, tx) => s + tx.total, 0);
    const totalExpenses = filteredExpenses.reduce((s, e) => s + e.amount, 0);
    const cups = filtered.reduce((s, tx) => s + tx.items.reduce((ss, i) => ss + i.quantity, 0), 0);
    const avgTx = filtered.length > 0 ? Math.round(revenue / filtered.length) : 0;

    const menuCounts: Record<string, { name: string; qty: number }> = {};
    filtered.forEach(tx => {
      tx.items.forEach(item => {
        if (!menuCounts[item.menuItem.id]) menuCounts[item.menuItem.id] = { name: item.menuItem.name, qty: 0 };
        menuCounts[item.menuItem.id].qty += item.quantity;
      });
    });
    const sorted = Object.values(menuCounts).sort((a, b) => b.qty - a.qty);

    const payDist = { tunai: 0, qris: 0, transfer: 0 };
    filtered.forEach(tx => { payDist[tx.paymentMethod] += tx.total; });

    return { revenue, totalExpenses, profit: revenue - totalExpenses, count: filtered.length, cups, avgTx, bestSellers: sorted.slice(0, 5), leastSellers: sorted.length > 0 ? sorted.slice(-3).reverse() : [], payDist };
  }, [transactions, expenses, period]);

  const shiftData = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    const todayTxs = transactions.filter(tx => tx.date.startsWith(todayStr));
    const morningStart = AppStorage.getMorningShiftStart();
    const morningEnd = AppStorage.getMorningShiftEnd();
    const eveningStart = AppStorage.getEveningShiftStart();
    const eveningEnd = AppStorage.getEveningShiftEnd();
    const toMins = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
    const calcShift = (startStr: string, endStr: string) => {
      const start = toMins(startStr), end = toMins(endStr);
      const txs = todayTxs.filter(tx => { const d = new Date(tx.date); const mins = d.getHours() * 60 + d.getMinutes(); return mins >= start && mins < end; });
      const revenue = txs.reduce((s, t) => s + t.total, 0);
      const cups = txs.reduce((s, t) => s + t.items.reduce((ss, i) => ss + i.quantity, 0), 0);
      const menuCounts: Record<string, { name: string; qty: number }> = {};
      txs.forEach(tx => tx.items.forEach(item => { if (!menuCounts[item.menuItem.id]) menuCounts[item.menuItem.id] = { name: item.menuItem.name, qty: 0 }; menuCounts[item.menuItem.id].qty += item.quantity; }));
      const best = Object.values(menuCounts).sort((a, b) => b.qty - a.qty)[0];
      return { revenue, count: txs.length, cups, best };
    };
    return {
      morning: { label: `Pagi (${morningStart} - ${morningEnd})`, ...calcShift(morningStart, morningEnd) },
      evening: { label: `Malam (${eveningStart} - ${eveningEnd})`, ...calcShift(eveningStart, eveningEnd) },
    };
  }, [transactions]);

  // 7-day trend chart data
  const trendData = useMemo(() => {
    const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split("T")[0];
      const dayTxs = transactions.filter(tx => tx.date.startsWith(dateStr));
      return {
        name: dayNames[d.getDay()],
        revenue: dayTxs.reduce((s, t) => s + t.total, 0),
        cups: dayTxs.reduce((s, t) => s + t.items.reduce((ss, i) => ss + i.quantity, 0), 0),
      };
    });
  }, [transactions]);

  // Pie chart data
  const pieData = useMemo(() => [
    { name: "Tunai", value: periodData.payDist.tunai },
    { name: "QRIS", value: periodData.payDist.qris },
    { name: "Transfer", value: periodData.payDist.transfer },
  ].filter(d => d.value > 0), [periodData.payDist]);

  const periodLabel: Record<ReportPeriod, string> = { daily: "Hari Ini", weekly: "7 Hari", monthly: "Bulan Ini", yearly: "Tahun Ini" };

  return (
    <Layout>
      <div className="bg-primary text-white p-4 sticky top-0 z-10 shadow-md">
        <h1 className="text-xl font-bold text-accent mb-3">Laporan</h1>
        {/* Period pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {(["daily", "weekly", "monthly", "yearly"] as ReportPeriod[]).map(p => (
            <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${period === p ? "bg-accent text-primary" : "bg-white/10 text-white/70"}`}>
              {periodLabel[p]}
            </button>
          ))}
        </div>
      </div>

      {/* Tab nav */}
      <div className="flex gap-0 bg-white dark:bg-card border-b border-border">
        {([["penjualan", "Penjualan"], ["shift", "Per Shift"], ["analitik", "Analitik"]] as [ReportTab, string][]).map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-colors ${tab === t ? "border-accent text-primary dark:text-foreground" : "border-transparent text-muted-foreground"}`}>{l}</button>
        ))}
      </div>

      <div className="flex-1 p-4 pb-24 space-y-4">

        {tab === "penjualan" && (
          <>
            {/* Revenue card */}
            <div className="bg-primary text-white rounded-2xl p-5">
              <p className="text-xs text-white/60 mb-1">Pendapatan {periodLabel[period]}</p>
              <p className="text-3xl font-bold text-accent">{formatRupiah(periodData.revenue)}</p>
              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/10">
                <div><p className="text-xs text-white/60">Pengeluaran</p><p className="text-lg font-bold text-red-400">{formatRupiah(periodData.totalExpenses)}</p></div>
                <div><p className="text-xs text-white/60">Est. Laba</p><p className={`text-lg font-bold ${periodData.profit >= 0 ? "text-green-400" : "text-red-400"}`}>{formatRupiah(periodData.profit)}</p></div>
              </div>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Transaksi", value: periodData.count, icon: ShoppingBag },
                { label: "Gelas", value: periodData.cups, icon: TrendingUp },
                { label: "Rata-rata", value: formatRupiah(periodData.avgTx), icon: BarChart2 },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="bg-white dark:bg-card border border-border rounded-2xl p-4 text-center shadow-sm">
                  <Icon size={18} className="text-accent mx-auto mb-1" />
                  <p className="text-base font-bold text-primary dark:text-foreground leading-tight">{value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{label}</p>
                </div>
              ))}
            </div>

            {/* Payment pie chart */}
            <div className="bg-white dark:bg-card border border-border rounded-2xl p-5 shadow-sm">
              <h3 className="font-bold text-primary dark:text-foreground mb-4">Distribusi Pembayaran</h3>
              {pieData.length > 0 ? (
                <div className="flex gap-4 items-center">
                  <PieChart width={120} height={120}>
                    <Pie data={pieData} cx={55} cy={55} innerRadius={35} outerRadius={55} dataKey="value" paddingAngle={3}>
                      {pieData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatRupiah(value)} />
                  </PieChart>
                  <div className="flex-1 space-y-2">
                    {[
                      { method: "tunai", label: "Tunai", icon: Banknote },
                      { method: "qris", label: "QRIS", icon: CreditCard },
                      { method: "transfer", label: "Transfer", icon: Wallet },
                    ].map(({ method, label, icon: Icon }) => {
                      const amt = periodData.payDist[method as keyof typeof periodData.payDist];
                      const pct = periodData.revenue > 0 ? Math.round((amt / periodData.revenue) * 100) : 0;
                      return (
                        <div key={method}>
                          <div className="flex justify-between text-xs mb-0.5">
                            <div className="flex items-center gap-1.5"><Icon size={12} /><span className="font-medium">{label}</span></div>
                            <span className="font-bold">{pct}%</span>
                          </div>
                          <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className="h-full bg-accent rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">Belum ada data</p>
              )}
            </div>

            {/* Best sellers */}
            {periodData.bestSellers.length > 0 && (
              <div className="bg-white dark:bg-card border border-border rounded-2xl p-5 shadow-sm">
                <h3 className="font-bold text-primary dark:text-foreground mb-4">Menu Terlaris</h3>
                {periodData.bestSellers.map((item, idx) => (
                  <div key={item.name} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${idx === 0 ? "bg-accent text-primary" : "bg-secondary text-primary dark:text-foreground"}`}>{idx + 1}</div>
                    <p className="flex-1 text-sm font-medium text-primary dark:text-foreground">{item.name}</p>
                    <p className="font-bold text-sm text-accent">{item.qty} porsi</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "shift" && (
          <>
            {[shiftData.morning, shiftData.evening].map((shift, idx) => (
              <div key={idx} className="bg-white dark:bg-card border border-border rounded-2xl p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Clock size={16} className="text-accent" />
                  <h3 className="font-bold text-primary dark:text-foreground text-sm">{shift.label}</h3>
                </div>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {[
                    { label: "Pendapatan", value: formatRupiah(shift.revenue) },
                    { label: "Transaksi", value: shift.count },
                    { label: "Gelas", value: shift.cups },
                  ].map(({ label, value }) => (
                    <div key={label} className="text-center">
                      <p className="text-xs text-muted-foreground mb-1">{label}</p>
                      <p className="font-bold text-primary dark:text-foreground text-sm">{value}</p>
                    </div>
                  ))}
                </div>
                {shift.best ? (
                  <div className="bg-secondary rounded-xl p-3">
                    <p className="text-xs text-muted-foreground mb-1">Terlaris</p>
                    <p className="font-bold text-primary dark:text-foreground text-sm">{shift.best.name} <span className="text-accent">({shift.best.qty} porsi)</span></p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-2">Belum ada transaksi</p>
                )}
              </div>
            ))}
          </>
        )}

        {tab === "analitik" && (
          <>
            {/* 7-day bar chart */}
            <div className="bg-white dark:bg-card border border-border rounded-2xl p-5 shadow-sm">
              <h3 className="font-bold text-primary dark:text-foreground mb-4">Tren Pendapatan (7 Hari)</h3>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={trendData} margin={{ top: 4, right: 4, left: -30, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => v > 0 ? `${Math.round(v / 1000)}k` : "0"} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="revenue" fill="#D4AF37" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* 7-day cups line chart */}
            <div className="bg-white dark:bg-card border border-border rounded-2xl p-5 shadow-sm">
              <h3 className="font-bold text-primary dark:text-foreground mb-4">Tren Gelas (7 Hari)</h3>
              <ResponsiveContainer width="100%" height={140}>
                <LineChart data={trendData} margin={{ top: 4, right: 4, left: -30, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip formatter={(v: number) => [`${v} gelas`, "Gelas"]} />
                  <Line type="monotone" dataKey="cups" stroke="#D4AF37" strokeWidth={2.5} dot={{ fill: "#D4AF37", r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* All-time top sellers */}
            {(() => {
              const allCounts: Record<string, { name: string; qty: number; revenue: number }> = {};
              transactions.forEach(tx => {
                tx.items.forEach(item => {
                  if (!allCounts[item.menuItem.id]) allCounts[item.menuItem.id] = { name: item.menuItem.name, qty: 0, revenue: 0 };
                  allCounts[item.menuItem.id].qty += item.quantity;
                  allCounts[item.menuItem.id].revenue += item.quantity * item.menuItem.price;
                });
              });
              const sorted = Object.values(allCounts).sort((a, b) => b.qty - a.qty).slice(0, 5);
              const chartData = sorted.map(item => ({ name: item.name.split(" ").slice(-2).join(" "), qty: item.qty }));
              const maxQty = sorted[0]?.qty || 1;

              return sorted.length > 0 ? (
                <div className="bg-white dark:bg-card border border-border rounded-2xl p-5 shadow-sm">
                  <h3 className="font-bold text-primary dark:text-foreground mb-4">Top 5 Menu (Semua Waktu)</h3>
                  <ResponsiveContainer width="100%" height={140}>
                    <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 16, left: 4, bottom: 0 }}>
                      <XAxis type="number" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} width={80} />
                      <Tooltip formatter={(v: number) => [`${v} porsi`, "Terjual"]} />
                      <Bar dataKey="qty" fill="#D4AF37" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                  {sorted.map((item, idx) => (
                    <div key={item.name} className="flex items-center gap-2 py-1.5 border-b border-border last:border-0 mt-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${idx === 0 ? "bg-accent text-primary" : "bg-secondary text-primary dark:text-foreground"}`}>{idx + 1}</span>
                      <div className="flex-1 min-w-0"><p className="text-sm font-medium text-primary dark:text-foreground truncate">{item.name}</p></div>
                      <div className="text-right shrink-0"><p className="font-bold text-sm text-accent">{item.qty}</p><p className="text-xs text-muted-foreground">{formatRupiah(item.revenue)}</p></div>
                    </div>
                  ))}
                </div>
              ) : <div className="bg-white dark:bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground shadow-sm"><p>Belum ada data transaksi</p></div>;
            })()}
          </>
        )}
      </div>
    </Layout>
  );
}
