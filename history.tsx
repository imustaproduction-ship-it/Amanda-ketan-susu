// src/pages/history.tsx
import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { useAppContext } from "@/context/AppContext";
import { AppStorage } from "@/lib/storage";
import { formatRupiah, formatDate, formatTime } from "@/lib/utils";
import { Transaction } from "@/lib/storage";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronDown, Receipt, Trash2, RotateCcw, Filter, X } from "lucide-react";
import { toast } from "sonner";

type DateFilter = "today" | "yesterday" | "week" | "all";
type PayFilter = "all" | "tunai" | "qris" | "transfer";

export default function History() {
  const { transactions, refreshTransactions } = useAppContext();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [payFilter, setPayFilter] = useState<PayFilter>("all");
  const [showDeleted, setShowDeleted] = useState(false);
  const [deletedTxs, setDeletedTxs] = useState<Transaction[]>([]);
  const [showFilter, setShowFilter] = useState(false);

  const loadDeleted = () => {
    setDeletedTxs(AppStorage.getDeletedTransactions());
  };

  const handleShowDeleted = () => {
    loadDeleted();
    setShowDeleted(true);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Hapus transaksi ini? Bisa dipulihkan nanti.")) return;
    AppStorage.softDeleteTransaction(id);
    refreshTransactions();
    toast.success("Transaksi dihapus");
  };

  const handleRestore = (id: string) => {
    AppStorage.restoreTransaction(id);
    refreshTransactions();
    loadDeleted();
    toast.success("Transaksi berhasil dipulihkan");
  };

  const getShift = (dateStr: string) => {
    const d = new Date(dateStr);
    const h = d.getHours();
    if (h >= 6 && h < 12) return "Pagi";
    if (h >= 12 && h < 17) return "Siang";
    return "Malam";
  };

  const filtered = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const yesterdayStr = new Date(now.getTime() - 86400000).toISOString().split('T')[0];

    return transactions.filter(tx => {
      const txDateStr = tx.date.split('T')[0];
      const matchDate = dateFilter === "all" ? true
        : dateFilter === "today" ? txDateStr === todayStr
        : dateFilter === "yesterday" ? txDateStr === yesterdayStr
        : (now.getTime() - new Date(txDateStr).getTime()) < 7*86400000;
      const matchPay = payFilter === "all" || tx.paymentMethod === payFilter;
      const matchSearch = !search || tx.orderNumber.toLowerCase().includes(search.toLowerCase())
        || tx.items.some(i => i.menuItem.name.toLowerCase().includes(search.toLowerCase()));
      return matchDate && matchPay && matchSearch;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, dateFilter, payFilter, search]);

  const grouped = useMemo(() => {
    const g: Record<string, Transaction[]> = {};
    filtered.forEach(tx => {
      const d = tx.date.split('T')[0];
      if (!g[d]) g[d] = [];
      g[d].push(tx);
    });
    return g;
  }, [filtered]);

  const hasActiveFilter = dateFilter !== "all" || payFilter !== "all" || search;

  return (
    <Layout>
      <div className="bg-primary text-white p-4 sticky top-0 z-10 shadow-md">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-xl font-bold text-accent">Riwayat Transaksi</h1>
          <div className="flex gap-2">
            <button onClick={handleShowDeleted} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center active:bg-white/20">
              <RotateCcw size={16} />
            </button>
            <button onClick={() => setShowFilter(!showFilter)} className={`w-9 h-9 rounded-full flex items-center justify-center active:bg-white/20 ${hasActiveFilter ? "bg-accent text-primary" : "bg-white/10"}`}>
              <Filter size={16} />
            </button>
          </div>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari no. order atau menu..." className="w-full bg-white/10 text-white placeholder:text-white/40 rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none" />
        </div>
      </div>

      {/* Filter panel */}
      <AnimatePresence>
        {showFilter && (
          <motion.div initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden bg-secondary border-b border-border">
            <div className="p-4 space-y-3">
              <div>
                <p className="text-xs font-bold text-muted-foreground mb-2">Tanggal</p>
                <div className="flex gap-2 flex-wrap">
                  {([["all","Semua"],["today","Hari Ini"],["yesterday","Kemarin"],["week","7 Hari"]] as [DateFilter,string][]).map(([v,l]) => (
                    <button key={v} onClick={() => setDateFilter(v)} className={`px-3 py-1.5 rounded-full text-xs font-semibold ${dateFilter===v?"bg-primary text-white":"bg-white border border-border text-muted-foreground"}`}>{l}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground mb-2">Pembayaran</p>
                <div className="flex gap-2">
                  {([["all","Semua"],["tunai","Tunai"],["qris","QRIS"],["transfer","Transfer"]] as [PayFilter,string][]).map(([v,l]) => (
                    <button key={v} onClick={() => setPayFilter(v)} className={`px-3 py-1.5 rounded-full text-xs font-semibold ${payFilter===v?"bg-primary text-white":"bg-white border border-border text-muted-foreground"}`}>{l}</button>
                  ))}
                </div>
              </div>
              {hasActiveFilter && (
                <button onClick={() => { setDateFilter("all"); setPayFilter("all"); setSearch(""); }} className="text-xs font-bold text-destructive flex items-center gap-1">
                  <X size={12} /> Reset Filter
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary bar */}
      <div className="px-4 py-2 bg-white border-b border-border flex justify-between items-center">
        <p className="text-xs text-muted-foreground">{filtered.length} transaksi</p>
        <p className="text-xs font-bold text-primary">{formatRupiah(filtered.reduce((s,t) => s+t.total, 0))}</p>
      </div>

      <div className="flex-1 p-4 pb-24">
        {Object.keys(grouped).length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <Receipt size={48} className="mb-4 opacity-20" />
            <p className="font-medium">Tidak ada transaksi ditemukan</p>
          </div>
        ) : (
          Object.entries(grouped).map(([date, txs]) => {
            const dailyTotal = txs.reduce((sum, tx) => sum + tx.total, 0);
            return (
              <div key={date} className="mb-8">
                <div className="flex justify-between items-center mb-3">
                  <h2 className="font-bold text-primary">{formatDate(date)}</h2>
                  <span className="text-sm font-bold text-accent bg-primary px-2 py-1 rounded-md">{formatRupiah(dailyTotal)}</span>
                </div>
                <div className="space-y-3">
                  {txs.map(tx => (
                    <div key={tx.id} className="bg-white border border-border rounded-xl overflow-hidden shadow-sm">
                      <button onClick={() => setExpandedId(prev => prev === tx.id ? null : tx.id)} className="w-full p-4 flex justify-between items-center bg-white active:bg-secondary transition-colors text-left">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-primary">{tx.orderNumber}</span>
                            <span className="text-xs font-medium text-muted-foreground px-2 py-0.5 bg-secondary rounded-full capitalize">{tx.paymentMethod}</span>
                            <span className="text-xs font-medium text-muted-foreground px-2 py-0.5 bg-secondary rounded-full">{getShift(tx.date)}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">{formatTime(tx.date)} • {tx.items.reduce((s,i) => s+i.quantity, 0)} item</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-primary">{formatRupiah(tx.total)}</span>
                          <button onClick={e => { e.stopPropagation(); handleDelete(tx.id); }} className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center active:bg-destructive/20">
                            <Trash2 size={14} className="text-destructive" />
                          </button>
                          <ChevronDown size={16} className={`text-muted-foreground transition-transform ${expandedId === tx.id ? "rotate-180" : ""}`} />
                        </div>
                      </button>
                      <AnimatePresence>
                        {expandedId === tx.id && (
                          <motion.div initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden border-t border-dashed border-border bg-secondary/30">
                            <div className="p-4 space-y-2">
                              {tx.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between text-sm">
                                  <span>{item.quantity}x {item.menuItem.name}</span>
                                  <span className="font-medium text-primary">{formatRupiah(item.quantity * item.menuItem.price)}</span>
                                </div>
                              ))}
                              <div className="pt-2 mt-2 border-t border-dashed border-border/50 text-sm">
                                <div className="flex justify-between font-bold text-primary mb-1"><span>Total</span><span>{formatRupiah(tx.total)}</span></div>
                                {tx.paymentMethod === "tunai" && tx.amountPaid && (
                                  <>
                                    <div className="flex justify-between text-muted-foreground"><span>Tunai</span><span>{formatRupiah(tx.amountPaid)}</span></div>
                                    <div className="flex justify-between text-muted-foreground"><span>Kembalian</span><span>{formatRupiah(tx.change || 0)}</span></div>
                                  </>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Deleted transactions drawer */}
      <AnimatePresence>
        {showDeleted && (
          <>
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 bg-primary/60 z-50" onClick={() => setShowDeleted(false)} />
            <motion.div initial={{y:"100%"}} animate={{y:0}} exit={{y:"100%"}} transition={{type:"spring",damping:25,stiffness:200}} className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl max-w-md mx-auto z-50 max-h-[80vh] flex flex-col">
              <div className="p-4 flex justify-between items-center border-b border-border">
                <h2 className="font-bold text-lg text-primary">Transaksi Dihapus</h2>
                <button onClick={() => setShowDeleted(false)} className="p-2 bg-secondary rounded-full"><X size={18} /></button>
              </div>
              <div className="overflow-y-auto flex-1 p-4 space-y-3">
                {deletedTxs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                    <p className="font-medium">Tidak ada transaksi yang dihapus</p>
                  </div>
                ) : deletedTxs.map(tx => (
                  <div key={tx.id} className="bg-secondary rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-primary">{tx.orderNumber}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(tx.date.split('T')[0])} • {formatTime(tx.date)}</p>
                      <p className="text-sm font-semibold text-primary mt-1">{formatRupiah(tx.total)}</p>
                    </div>
                    <button onClick={() => handleRestore(tx.id)} className="px-3 py-2 bg-primary text-accent text-xs font-bold rounded-xl active:scale-95 transition-transform">
                      Pulihkan
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Layout>
  );
}