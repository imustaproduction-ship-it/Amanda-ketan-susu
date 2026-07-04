// src/pages/expenses.tsx
import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { useAppContext } from "@/context/AppContext";
import { AppStorage, Expense, EXPENSE_CATEGORIES, ExpenseCategory } from "@/lib/storage";
import { formatRupiah, formatDate, formatTime } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Pencil, Trash2, X, Receipt, Filter } from "lucide-react";
import { toast } from "sonner";

export default function Expenses() {
  const { expenses, refreshExpenses } = useAppContext();
  const [search, setSearch] = useState("");
  const [filterDate, setFilterDate] = useState("today"); // "today" | "week" | "month" | "all"
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  // Form state
  const [category, setCategory] = useState<ExpenseCategory>("Lain-lain");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);

  const openAdd = () => {
    setEditingExpense(null);
    setCategory("Lain-lain");
    setDescription("");
    setAmount("");
    setFormDate(new Date().toISOString().split('T')[0]);
    setShowForm(true);
  };

  const openEdit = (exp: Expense) => {
    setEditingExpense(exp);
    setCategory(exp.category);
    setDescription(exp.description);
    setAmount(exp.amount.toString());
    setFormDate(exp.date.split('T')[0]);
    setShowForm(true);
  };

  const handleSave = () => {
    const amt = parseInt(amount.replace(/\D/g, "") || "0");
    if (!amt || amt <= 0) { toast.error("Jumlah harus lebih dari 0"); return; }
    const expense: Expense = {
      id: editingExpense?.id || crypto.randomUUID(),
      category,
      description: description.trim() || category,
      amount: amt,
      date: new Date(formDate + "T" + new Date().toTimeString().split(' ')[0]).toISOString(),
    };
    if (editingExpense) {
      AppStorage.updateExpense(expense);
      toast.success("Pengeluaran berhasil diubah");
    } else {
      AppStorage.addExpense(expense);
      toast.success("Pengeluaran berhasil ditambahkan");
    }
    refreshExpenses();
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Hapus pengeluaran ini?")) return;
    AppStorage.deleteExpense(id);
    refreshExpenses();
    toast.success("Pengeluaran dihapus");
  };

  const filtered = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    return expenses.filter(e => {
      const eDate = e.date.split('T')[0];
      const matchDate = filterDate === "all" ? true
        : filterDate === "today" ? eDate === todayStr
        : filterDate === "week" ? (now.getTime() - new Date(eDate).getTime()) < 7*86400000
        : (new Date(eDate).getMonth() === now.getMonth() && new Date(eDate).getFullYear() === now.getFullYear());
      const matchSearch = !search || e.description.toLowerCase().includes(search.toLowerCase()) || e.category.toLowerCase().includes(search.toLowerCase());
      return matchDate && matchSearch;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, filterDate, search]);

  const totalFiltered = filtered.reduce((s, e) => s + e.amount, 0);

  // Group by date
  const grouped = useMemo(() => {
    const g: Record<string, Expense[]> = {};
    filtered.forEach(e => {
      const d = e.date.split('T')[0];
      if (!g[d]) g[d] = [];
      g[d].push(e);
    });
    return g;
  }, [filtered]);

  const filterLabels = { today: "Hari Ini", week: "7 Hari", month: "Bulan Ini", all: "Semua" };

  return (
    <Layout>
      <div className="bg-primary text-white p-4 sticky top-0 z-10 shadow-md">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-xl font-bold text-accent">Pengeluaran</h1>
          <button onClick={openAdd} className="w-9 h-9 rounded-full bg-accent text-primary flex items-center justify-center active:scale-95 transition-transform">
            <Plus size={20} />
          </button>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari pengeluaran..." className="w-full bg-white/10 text-white placeholder:text-white/40 rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none focus:bg-white/20" />
        </div>
      </div>

      {/* Filter tabs */}
      <div className="px-4 pt-3 pb-1 flex gap-2">
        {(["today","week","month","all"] as const).map(f => (
          <button key={f} onClick={() => setFilterDate(f)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${filterDate === f ? "bg-primary text-white" : "bg-secondary text-muted-foreground"}`}>
            {filterLabels[f]}
          </button>
        ))}
      </div>

      {/* Summary */}
      <div className="mx-4 mt-3 bg-primary text-white rounded-2xl p-4 flex justify-between items-center">
        <div>
          <p className="text-xs text-white/60">Total Pengeluaran</p>
          <p className="text-2xl font-bold text-accent">{formatRupiah(totalFiltered)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-white/60">{filtered.length} item</p>
        </div>
      </div>

      <div className="flex-1 p-4 pb-24 space-y-6">
        {Object.keys(grouped).length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
            <Receipt size={48} className="mb-3 opacity-20" />
            <p className="font-medium">Belum ada pengeluaran</p>
            <p className="text-sm mt-1">Tap + untuk menambahkan</p>
          </div>
        ) : (
          Object.entries(grouped).map(([date, items]) => (
            <div key={date}>
              <div className="flex justify-between items-center mb-2">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{formatDate(date)}</p>
                <p className="text-xs font-bold text-primary">{formatRupiah(items.reduce((s,e) => s+e.amount, 0))}</p>
              </div>
              <div className="space-y-2">
                {items.map(exp => (
                  <div key={exp.id} className="bg-white border border-border rounded-xl p-4 flex items-center gap-3 shadow-sm">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-primary text-sm truncate">{exp.description}</p>
                      <p className="text-xs text-muted-foreground">{exp.category} • {formatTime(exp.date)}</p>
                    </div>
                    <p className="font-bold text-primary shrink-0">{formatRupiah(exp.amount)}</p>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => openEdit(exp)} className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center active:bg-border">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => handleDelete(exp.id)} className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center active:bg-destructive/20">
                        <Trash2 size={14} className="text-destructive" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit bottom sheet */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 bg-primary/60 backdrop-blur-sm z-50" onClick={() => setShowForm(false)} />
            <motion.div initial={{y:"100%"}} animate={{y:0}} exit={{y:"100%"}} transition={{type:"spring",damping:25,stiffness:200}} className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl max-w-md mx-auto z-50 max-h-[90vh] flex flex-col">
              <div className="p-4 flex justify-between items-center border-b border-border">
                <h2 className="font-bold text-lg text-primary">{editingExpense ? "Edit Pengeluaran" : "Tambah Pengeluaran"}</h2>
                <button onClick={() => setShowForm(false)} className="p-2 bg-secondary rounded-full"><X size={18} /></button>
              </div>
              <div className="overflow-y-auto p-4 space-y-4">
                {/* Category */}
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Kategori</label>
                  <select value={category} onChange={e => setCategory(e.target.value as ExpenseCategory)} className="w-full border border-border rounded-xl px-4 py-3 text-primary font-medium focus:border-accent outline-none bg-white">
                    {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                {/* Description */}
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Keterangan (opsional)</label>
                  <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Contoh: Beli arang 2 karung" className="w-full border border-border rounded-xl px-4 py-3 text-primary font-medium focus:border-accent outline-none" />
                </div>
                {/* Amount */}
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Jumlah (Rp)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">Rp</span>
                    <input type="text" inputMode="numeric" value={amount} onChange={e => { const v = e.target.value.replace(/\D/g,""); setAmount(v ? parseInt(v).toLocaleString("id-ID") : ""); }} placeholder="0" className="w-full border border-border rounded-xl py-3 pl-12 pr-4 font-bold text-xl focus:border-accent outline-none" />
                  </div>
                </div>
                {/* Date */}
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Tanggal</label>
                  <input type="date" value={formDate} onChange={e => setFormDate(e.target.value)} className="w-full border border-border rounded-xl px-4 py-3 text-primary font-medium focus:border-accent outline-none" />
                </div>
              </div>
              <div className="p-4 border-t border-border">
                <button onClick={handleSave} className="w-full py-4 bg-primary text-accent font-bold text-lg rounded-2xl active:scale-95 transition-transform">
                  {editingExpense ? "Simpan Perubahan" : "Tambah Pengeluaran"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Layout>
  );
}