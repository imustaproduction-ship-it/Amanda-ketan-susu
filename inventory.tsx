import { useState } from "react";
import { Layout } from "@/components/Layout";
import { AppStorage, InventoryItem } from "@/lib/storage";
import { useAppContext } from "@/context/AppContext";
import { toast } from "sonner";
import { Search, Plus, Minus, Edit2, AlertTriangle, ArrowDown, ArrowUp, Activity, X, Trash2, ShoppingCart } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export default function InventoryPage() {
  const { inventoryItems, refreshInventory } = useAppContext();
  const [search, setSearch] = useState("");
  
  // Modal states
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txMode, setTxMode] = useState<"add" | "reduce">("add");
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [txAmount, setTxAmount] = useState("");
  const [txNote, setTxNote] = useState("");

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [formName, setFormName] = useState("");
  const [formUnit, setFormUnit] = useState("");
  const [formStock, setFormStock] = useState("");
  const [formMinStock, setFormMinStock] = useState("");

  const stockHistory = AppStorage.getStockHistory().slice(0, 20); // Show last 20

  const filteredItems = inventoryItems.filter(item => item.name.toLowerCase().includes(search.toLowerCase()));
  const lowStockItems = inventoryItems.filter(i => i.currentStock <= i.minStock);

  const handleOpenTxModal = (item: InventoryItem, mode: "add" | "reduce") => {
    setSelectedItem(item);
    setTxMode(mode);
    setTxAmount("");
    setTxNote("");
    setIsTxModalOpen(true);
  };

  const handleCloseTxModal = () => {
    setIsTxModalOpen(false);
    setSelectedItem(null);
  };

  const handleSaveTx = () => {
    if (!selectedItem) return;
    const amount = parseInt(txAmount.replace(/\D/g, ""));
    if (isNaN(amount) || amount <= 0) {
      toast.error("Jumlah tidak valid");
      return;
    }

    if (txMode === "reduce" && amount > selectedItem.currentStock) {
      toast.error("Jumlah pengurangan melebihi stok saat ini");
      return;
    }

    const newStock = txMode === "add" ? selectedItem.currentStock + amount : selectedItem.currentStock - amount;
    
    const newItems = inventoryItems.map(i => i.id === selectedItem.id ? { ...i, currentStock: newStock } : i);
    AppStorage.setInventoryItems(newItems);
    
    AppStorage.addStockHistory({
      id: crypto.randomUUID(),
      inventoryItemId: selectedItem.id,
      type: txMode,
      amount,
      note: txNote.trim() || (txMode === "add" ? "Penambahan stok" : "Pengurangan stok"),
      date: new Date().toISOString()
    });

    refreshInventory();
    handleCloseTxModal();
    toast.success("Stok berhasil diperbarui");
  };

  const handleOpenEditModal = (item?: InventoryItem) => {
    if (item) {
      setSelectedItem(item);
      setFormName(item.name);
      setFormUnit(item.unit);
      setFormStock(item.currentStock.toString());
      setFormMinStock(item.minStock.toString());
    } else {
      setSelectedItem(null);
      setFormName("");
      setFormUnit("pcs");
      setFormStock("0");
      setFormMinStock("10");
    }
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedItem(null);
  };

  const handleSaveItem = () => {
    if (!formName.trim() || !formUnit.trim()) {
      toast.error("Nama dan satuan wajib diisi");
      return;
    }

    const currentStock = parseInt(formStock.replace(/\D/g, "")) || 0;
    const minStock = parseInt(formMinStock.replace(/\D/g, "")) || 0;

    let newItems = [...inventoryItems];
    if (selectedItem) {
      newItems = newItems.map(i => i.id === selectedItem.id ? { ...i, name: formName, unit: formUnit, currentStock, minStock } : i);
      toast.success("Barang berhasil diperbarui");
    } else {
      newItems.push({
        id: crypto.randomUUID(),
        name: formName,
        unit: formUnit,
        currentStock,
        minStock
      });
      toast.success("Barang baru berhasil ditambahkan");
    }

    AppStorage.setInventoryItems(newItems);
    refreshInventory();
    handleCloseEditModal();
  };

  const handleDeleteItem = (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus barang ini?")) {
      const newItems = inventoryItems.filter(i => i.id !== id);
      AppStorage.setInventoryItems(newItems);
      refreshInventory();
      toast.success("Barang berhasil dihapus");
      handleCloseEditModal();
    }
  };

  const formatDateShort = (iso: string) => {
    const d = new Date(iso);
    return `${d.getDate()}/${d.getMonth()+1} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
  };

  return (
    <Layout>
      <div className="bg-primary text-white p-4 sticky top-0 z-10 shadow-md">
        <h1 className="text-xl font-bold text-accent">Inventori</h1>
        <div className="mt-4 relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input 
            type="text"
            placeholder="Cari barang..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/10 border border-white/20 rounded-xl py-2 pl-10 pr-4 text-white placeholder:text-white/50 focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="p-4 flex-1 pb-20">
        {lowStockItems.length > 0 && search === "" && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 mb-4 flex gap-3">
            <AlertTriangle size={20} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-700 text-sm">Perhatian: {lowStockItems.length} barang menipis</p>
              <p className="text-xs text-amber-600/80">Segera lakukan restok untuk menghindari kehabisan.</p>
            </div>
          </div>
        )}

        <button 
          onClick={() => handleOpenEditModal()}
          className="w-full bg-accent text-primary font-bold py-3 rounded-xl flex items-center justify-center gap-2 mb-6 active:scale-95 transition-transform"
        >
          <Plus size={20} />
          Tambah Barang Baru
        </button>

        <div className="space-y-3 mb-8">
          {filteredItems.map(item => {
            const isLow = item.currentStock <= item.minStock;
            const percentage = Math.min((item.currentStock / (item.minStock * 3)) * 100, 100);
            
            return (
              <div key={item.id} className="bg-white rounded-2xl p-4 border border-border shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h3 className="font-bold text-primary flex items-center gap-2">
                      {item.name}
                      {isLow && <span className="bg-destructive/10 text-destructive text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">Low</span>}
                    </h3>
                  </div>
                  <button onClick={() => handleOpenEditModal(item)} className="p-1 text-muted-foreground active:text-primary">
                    <Edit2 size={16} />
                  </button>
                </div>

                <div className="flex items-end justify-between mb-3">
                  <div>
                    <p className={`text-2xl font-black ${isLow ? 'text-destructive' : 'text-primary'}`}>
                      {item.currentStock} <span className="text-sm font-medium text-muted-foreground">{item.unit}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">Min. stok: {item.minStock}</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleOpenTxModal(item, "reduce")}
                      className="w-10 h-10 rounded-xl bg-secondary text-primary flex items-center justify-center active:bg-border transition-colors"
                    >
                      <Minus size={20} />
                    </button>
                    <button 
                      onClick={() => handleOpenTxModal(item, "add")}
                      className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center active:bg-primary/80 transition-colors"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                </div>

                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${isLow ? 'bg-destructive' : 'bg-primary'}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {search === "" && (
          <div className="bg-white rounded-2xl border border-border overflow-hidden">
            <div className="p-4 border-b border-border flex items-center gap-2">
              <Activity size={18} className="text-muted-foreground" />
              <h2 className="font-bold text-primary">Riwayat Stok Terakhir</h2>
            </div>
            {stockHistory.length === 0 ? (
              <p className="p-4 text-center text-sm text-muted-foreground">Belum ada riwayat</p>
            ) : (
              <div className="divide-y divide-border">
                {stockHistory.map(history => {
                  const item = inventoryItems.find(i => i.id === history.inventoryItemId);
                  const isAdd = history.type === "add";
                  const isReduce = history.type === "reduce";
                  const isAuto = history.type === "auto";
                  
                  let Icon = Minus;
                  let iconColor = "text-muted-foreground";
                  let bg = "bg-secondary";
                  
                  if (isAdd) { Icon = ArrowUp; iconColor = "text-green-600"; bg = "bg-green-100"; }
                  else if (isReduce) { Icon = ArrowDown; iconColor = "text-destructive"; bg = "bg-destructive/10"; }
                  else if (isAuto) { Icon = ShoppingCart; iconColor = "text-accent"; bg = "bg-accent/20"; }

                  return (
                    <div key={history.id} className="p-3 flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${bg}`}>
                        <Icon size={14} className={iconColor} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-0.5">
                          <p className="text-sm font-bold text-primary truncate">{item?.name || "Unknown Item"}</p>
                          <span className={`text-sm font-bold ${isAdd ? 'text-green-600' : 'text-primary'}`}>
                            {isAdd ? '+' : '-'}{history.amount}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <p className="text-xs text-muted-foreground truncate">{history.note}</p>
                          <span className="text-[10px] text-muted-foreground ml-2 shrink-0">{formatDateShort(history.date)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Transaction Modal */}
      <AnimatePresence>
        {isTxModalOpen && selectedItem && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-primary/60 backdrop-blur-sm z-50 max-w-md mx-auto"
              onClick={handleCloseTxModal}
            />
            <motion.div 
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl max-w-md mx-auto z-50 flex flex-col"
            >
              <div className="p-4 flex justify-between items-center border-b border-border">
                <div>
                  <h2 className="font-bold text-lg text-primary">{selectedItem.name}</h2>
                  <p className="text-sm text-muted-foreground">Stok saat ini: <span className="font-bold text-primary">{selectedItem.currentStock} {selectedItem.unit}</span></p>
                </div>
                <button onClick={handleCloseTxModal} className="p-2 bg-secondary rounded-full">
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-4 space-y-4">
                <div className="flex bg-secondary p-1 rounded-xl">
                  <button 
                    onClick={() => setTxMode("add")}
                    className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${txMode === "add" ? 'bg-white text-primary shadow' : 'text-muted-foreground'}`}
                  >
                    Tambah Stok
                  </button>
                  <button 
                    onClick={() => setTxMode("reduce")}
                    className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${txMode === "reduce" ? 'bg-white text-primary shadow' : 'text-muted-foreground'}`}
                  >
                    Kurangi Stok
                  </button>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Jumlah ({selectedItem.unit})</label>
                  <input 
                    type="text" 
                    inputMode="numeric"
                    value={txAmount}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      setTxAmount(val ? parseInt(val).toLocaleString("id-ID") : "");
                    }}
                    className="w-full bg-white border-2 border-border focus:border-accent outline-none rounded-xl py-3 px-4 font-bold text-xl text-primary transition-colors text-center"
                    placeholder="0"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Catatan (Opsional)</label>
                  <input 
                    type="text" 
                    value={txNote}
                    onChange={(e) => setTxNote(e.target.value)}
                    className="w-full bg-white border-2 border-border focus:border-accent outline-none rounded-xl py-3 px-4 font-medium text-primary transition-colors"
                    placeholder={txMode === "add" ? "Misal: Pembelian dari supplier" : "Misal: Barang rusak"}
                  />
                </div>
              </div>

              <div className="p-4 border-t border-border mt-auto bg-white pb-safe">
                <button
                  onClick={handleSaveTx}
                  className="w-full py-4 rounded-2xl font-bold text-lg transition-all active:scale-95 flex justify-center bg-primary text-accent"
                >
                  Simpan Transaksi
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Edit/Add Item Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-primary/60 backdrop-blur-sm z-50 max-w-md mx-auto"
              onClick={handleCloseEditModal}
            />
            <motion.div 
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl max-w-md mx-auto z-50 flex flex-col max-h-[90vh]"
            >
              <div className="p-4 flex justify-between items-center border-b border-border">
                <h2 className="font-bold text-lg text-primary">{selectedItem ? 'Edit Barang' : 'Tambah Barang Baru'}</h2>
                <button onClick={handleCloseEditModal} className="p-2 bg-secondary rounded-full">
                  <X size={20} />
                </button>
              </div>
              
              <div className="overflow-y-auto p-4 space-y-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Nama Barang</label>
                  <input 
                    type="text" 
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-white border-2 border-border focus:border-accent outline-none rounded-xl py-3 px-4 font-bold text-primary transition-colors"
                    placeholder="Misal: Susu Kental Manis"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Stok Saat Ini</label>
                    <input 
                      type="text" 
                      inputMode="numeric"
                      value={formStock}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "");
                        setFormStock(val ? parseInt(val).toString() : "");
                      }}
                      className="w-full bg-white border-2 border-border focus:border-accent outline-none rounded-xl py-3 px-4 font-bold text-primary transition-colors text-center"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Satuan</label>
                    <input 
                      type="text" 
                      value={formUnit}
                      onChange={(e) => setFormUnit(e.target.value)}
                      className="w-full bg-white border-2 border-border focus:border-accent outline-none rounded-xl py-3 px-4 font-bold text-primary transition-colors text-center lowercase"
                      placeholder="pcs/kg/dll"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Batas Minimal Stok (Low Stock)</label>
                  <input 
                    type="text" 
                    inputMode="numeric"
                    value={formMinStock}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      setFormMinStock(val ? parseInt(val).toString() : "");
                    }}
                    className="w-full bg-white border-2 border-border focus:border-accent outline-none rounded-xl py-3 px-4 font-bold text-primary transition-colors text-center"
                    placeholder="10"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">Aplikasi akan memberi peringatan jika stok menyentuh angka ini.</p>
                </div>
              </div>

              <div className="p-4 border-t border-border mt-auto bg-white pb-safe flex gap-2">
                {selectedItem && (
                  <button
                    onClick={() => handleDeleteItem(selectedItem.id)}
                    className="py-4 px-6 rounded-2xl font-bold text-lg transition-all active:scale-95 bg-destructive/10 text-destructive"
                  >
                    <Trash2 size={24} />
                  </button>
                )}
                <button
                  onClick={handleSaveItem}
                  className="flex-1 py-4 rounded-2xl font-bold text-lg transition-all active:scale-95 flex justify-center bg-primary text-accent"
                >
                  Simpan Barang
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Layout>
  );
}
