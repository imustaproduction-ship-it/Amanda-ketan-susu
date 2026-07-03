import { useState } from "react";
import { Layout } from "@/components/Layout";
import { AppStorage } from "@/lib/storage";
import { useAppContext } from "@/context/AppContext";
import { useLocation } from "wouter";
import { Download, Upload, AlertTriangle, CheckCircle, Shield, FileText } from "lucide-react";
import { toast } from "sonner";

function exportCSV(filename: string, headers: string[], rows: string[][]) {
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(","), ...rows.map(r => r.map(escape).join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export default function Backup() {
  const { logout, refreshTransactions, refreshExpenses, refreshInventory } = useAppContext();
  const [, setLocation] = useLocation();
  const [importing, setImporting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleExportJSON = () => {
    const data = AppStorage.exportAllData();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kasir-amanda-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Backup JSON berhasil diunduh");
  };

  const handleExportTransactionsCSV = () => {
    const txs = AppStorage.getTransactions();
    if (txs.length === 0) { toast.error("Tidak ada transaksi untuk diekspor"); return; }
    const headers = ["Tanggal", "Jam", "No. Order", "Item", "Jumlah", "Metode Bayar", "Total"];
    const rows = txs.flatMap(tx =>
      tx.items.map(item => [
        tx.date.split("T")[0],
        new Date(tx.date).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
        tx.orderNumber,
        item.menuItem.name,
        item.quantity.toString(),
        tx.paymentMethod,
        tx.total.toString(),
      ])
    );
    exportCSV(`transaksi-${new Date().toISOString().split("T")[0]}.csv`, headers, rows);
    toast.success("CSV Transaksi berhasil diunduh");
  };

  const handleExportExpensesCSV = () => {
    const exps = AppStorage.getExpenses();
    if (exps.length === 0) { toast.error("Tidak ada pengeluaran untuk diekspor"); return; }
    const headers = ["Tanggal", "Jam", "Kategori", "Keterangan", "Jumlah"];
    const rows = exps.map(e => [
      e.date.split("T")[0],
      new Date(e.date).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      e.category, e.description, e.amount.toString(),
    ]);
    exportCSV(`pengeluaran-${new Date().toISOString().split("T")[0]}.csv`, headers, rows);
    toast.success("CSV Pengeluaran berhasil diunduh");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!confirm("Import akan mengganti semua data saat ini. Lanjutkan?")) { e.target.value = ""; return; }

    setImporting(true);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        const hasKasirKey = Object.keys(data).some(k => k.startsWith("kasir_"));
        if (!hasKasirKey) { toast.error("File backup tidak valid"); setImporting(false); return; }
        AppStorage.importAllData(data);
        refreshTransactions(); refreshExpenses(); refreshInventory();
        setSuccess(true);
        toast.success("Data berhasil dipulihkan");
      } catch {
        toast.error("File tidak valid, pastikan format JSON yang benar");
      } finally {
        setImporting(false);
        e.target.value = "";
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (!confirm("PERINGATAN: Semua data akan dihapus permanen. Lanjutkan?")) return;
    if (!confirm("Konfirmasi kedua: Tindakan ini tidak dapat dibatalkan!")) return;
    AppStorage.clearAllData(); logout(); setLocation("/login");
    toast.success("Semua data telah direset");
  };

  const Card = ({ children, danger }: { children: React.ReactNode; danger?: boolean }) => (
    <div className={`border rounded-2xl p-5 shadow-sm ${danger ? "bg-destructive/5 border-destructive/20" : "bg-white dark:bg-card border-border"}`}>
      {children}
    </div>
  );

  return (
    <Layout>
      <div className="bg-primary text-white p-4 sticky top-0 z-10 shadow-md">
        <h1 className="text-xl font-bold text-accent">Backup & Restore</h1>
      </div>

      <div className="flex-1 p-4 pb-24 space-y-6">
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
            <CheckCircle size={20} className="text-green-600 shrink-0" />
            <p className="text-sm font-medium text-green-800">Data berhasil dipulihkan dari backup.</p>
          </div>
        )}

        <div className="bg-accent/10 border border-accent/30 rounded-2xl p-4 flex items-start gap-3">
          <Shield size={18} className="text-accent shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-primary dark:text-foreground text-sm">Tentang Backup</p>
            <p className="text-xs text-muted-foreground mt-1">Backup menyimpan semua data (transaksi, menu, inventori, pengaturan) ke file JSON. Simpan file tersebut di tempat yang aman untuk memulihkan data jika diperlukan.</p>
          </div>
        </div>

        {/* JSON Export */}
        <section>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-1">Ekspor Data</p>
          <div className="space-y-3">
            <Card>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center"><Download size={22} className="text-primary dark:text-foreground" /></div>
                <div>
                  <p className="font-bold text-primary dark:text-foreground">Unduh Backup (JSON)</p>
                  <p className="text-xs text-muted-foreground">Semua data tersimpan ke file .json</p>
                </div>
              </div>
              <button onClick={handleExportJSON} className="w-full py-3 bg-primary text-accent font-bold rounded-xl active:scale-95 transition-transform flex items-center justify-center gap-2">
                <Download size={18} /> Unduh Backup JSON
              </button>
            </Card>

            <Card>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center"><FileText size={22} className="text-primary dark:text-foreground" /></div>
                <div>
                  <p className="font-bold text-primary dark:text-foreground">Ekspor ke CSV</p>
                  <p className="text-xs text-muted-foreground">Buka di Excel / Google Sheets</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={handleExportTransactionsCSV} className="py-3 border-2 border-primary text-primary dark:text-foreground font-bold rounded-xl active:scale-95 transition-transform text-sm flex items-center justify-center gap-1.5">
                  <FileText size={15} /> Transaksi
                </button>
                <button onClick={handleExportExpensesCSV} className="py-3 border-2 border-primary text-primary dark:text-foreground font-bold rounded-xl active:scale-95 transition-transform text-sm flex items-center justify-center gap-1.5">
                  <FileText size={15} /> Pengeluaran
                </button>
              </div>
            </Card>
          </div>
        </section>

        {/* Import */}
        <section>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-1">Impor Data</p>
          <Card>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center"><Upload size={22} className="text-primary dark:text-foreground" /></div>
              <div>
                <p className="font-bold text-primary dark:text-foreground">Pulihkan dari Backup</p>
                <p className="text-xs text-muted-foreground">Pilih file .json backup sebelumnya</p>
              </div>
            </div>
            <label className={`w-full py-3.5 border-2 border-dashed border-border rounded-xl flex items-center justify-center gap-2 font-semibold text-muted-foreground cursor-pointer active:bg-secondary transition-colors ${importing ? "opacity-50 cursor-not-allowed" : ""}`}>
              <Upload size={18} /> {importing ? "Memproses..." : "Pilih File Backup (.json)"}
              <input type="file" accept=".json" className="hidden" onChange={handleImport} disabled={importing} />
            </label>
          </Card>
        </section>

        {/* Reset */}
        <section>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-1">Zona Berbahaya</p>
          <Card danger>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center"><AlertTriangle size={22} className="text-destructive" /></div>
              <div>
                <p className="font-bold text-destructive">Reset Semua Data</p>
                <p className="text-xs text-muted-foreground">Menghapus seluruh data secara permanen</p>
              </div>
            </div>
            <button onClick={handleReset} className="w-full py-3 bg-destructive text-white font-bold rounded-xl active:scale-95 transition-transform flex items-center justify-center gap-2">
              <AlertTriangle size={18} /> Hapus Semua Data
            </button>
          </Card>
        </section>
      </div>
    </Layout>
  );
}
