import { useState, useMemo, useEffect, useCallback } from "react";
import { Layout } from "@/components/Layout";
import { AppStorage, MenuItem, CartItem, Transaction } from "@/lib/storage";
import { useAppContext } from "@/context/AppContext";
import { formatRupiah, formatDate, formatTime } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Minus, Plus, ShoppingBag, X, Search, Trash2, StickyNote, Tag, Share2, Copy, CheckCircle, Printer } from "lucide-react";
import { toast } from "sonner";

function getShiftLabel(): string {
  const h = new Date().getHours();
  const morningStart = parseInt(AppStorage.getMorningShiftStart().split(":")[0]);
  const morningEnd = parseInt(AppStorage.getMorningShiftEnd().split(":")[0]);
  const eveningStart = parseInt(AppStorage.getEveningShiftStart().split(":")[0]);
  const eveningEnd = parseInt(AppStorage.getEveningShiftEnd().split(":")[0]);
  if (h >= morningStart && h < morningEnd) return "Pagi";
  if (h >= eveningStart && h < eveningEnd) return "Malam";
  return "Siang";
}

interface ReceiptData {
  businessName: string;
  businessAddress: string;
  orderNumber: string;
  date: string;
  shift: string;
  items: CartItem[];
  note: string;
  discount: number;
  subtotal: number;
  total: number;
  paymentMethod: string;
  amountPaid?: number;
  change?: number;
}

function ReceiptModal({ receipt, onClose }: { receipt: ReceiptData; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const receiptText = useMemo(() => {
    const line = "================================";
    const divider = "--------------------------------";
    let text = `${line}\n`;
    text += `     ${receipt.businessName}\n`;
    if (receipt.businessAddress) text += `  ${receipt.businessAddress}\n`;
    text += `${line}\n`;
    text += `No. Order : ${receipt.orderNumber}\n`;
    text += `Tanggal   : ${formatDate(receipt.date)}\n`;
    text += `Jam       : ${formatTime(receipt.date)}\n`;
    text += `Shift     : ${receipt.shift}\n`;
    text += `${divider}\n`;
    receipt.items.forEach(item => {
      const subtotal = item.quantity * item.menuItem.price;
      text += `${item.menuItem.name}\n`;
      text += `  ${item.quantity} x ${formatRupiah(item.menuItem.price)} = ${formatRupiah(subtotal)}\n`;
    });
    text += `${divider}\n`;
    text += `Subtotal  : ${formatRupiah(receipt.subtotal)}\n`;
    if (receipt.discount > 0) text += `Diskon    : -${formatRupiah(receipt.discount)}\n`;
    text += `TOTAL     : ${formatRupiah(receipt.total)}\n`;
    text += `${divider}\n`;
    const payLabel = receipt.paymentMethod === "tunai" ? "Tunai" : receipt.paymentMethod === "qris" ? "QRIS" : "Transfer";
    text += `Bayar     : ${payLabel}\n`;
    if (receipt.paymentMethod === "tunai" && receipt.amountPaid) {
      text += `Terima    : ${formatRupiah(receipt.amountPaid)}\n`;
      text += `Kembali   : ${formatRupiah(receipt.change || 0)}\n`;
    }
    if (receipt.note) text += `\nCatatan: ${receipt.note}\n`;
    text += `${line}\n`;
    text += `   Terima kasih sudah berkunjung!\n`;
    text += `     Sampai jumpa lagi 🙏\n`;
    text += `${line}`;
    return text;
  }, [receipt]);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `Struk ${receipt.orderNumber}`, text: receiptText });
      } catch { /* user cancelled */ }
    } else {
      handleCopy();
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(receiptText).then(() => {
      setCopied(true);
      toast.success("Struk disalin ke clipboard");
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handlePrint = () => {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`<html><body><pre style="font-family:monospace;font-size:13px;white-space:pre;">${receiptText}</pre></body></html>`);
    win.document.close();
    win.print();
  };

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 z-50" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div className="bg-white dark:bg-card rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
          {/* Success header */}
          <div className="bg-primary text-white p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center mx-auto mb-3">
              <CheckCircle size={32} className="text-primary" />
            </div>
            <h2 className="text-xl font-bold text-accent">Pembayaran Berhasil!</h2>
            <p className="text-white/70 text-sm mt-1">{receipt.orderNumber} · Shift {receipt.shift}</p>
          </div>

          {/* Receipt body */}
          <div id="receipt-print" className="p-5 font-mono text-xs border-b border-dashed border-border">
            <div className="text-center mb-4">
              <p className="font-bold text-sm text-primary dark:text-foreground">{receipt.businessName}</p>
              {receipt.businessAddress && <p className="text-muted-foreground">{receipt.businessAddress}</p>}
              <p className="text-muted-foreground mt-1">{formatDate(receipt.date)} · {formatTime(receipt.date)}</p>
            </div>

            <div className="border-t border-dashed border-border pt-3 space-y-1.5 mb-3">
              {receipt.items.map((item, i) => (
                <div key={i} className="flex justify-between">
                  <div>
                    <p className="font-medium text-primary dark:text-foreground text-xs">{item.menuItem.name}</p>
                    <p className="text-muted-foreground">{item.quantity} x {formatRupiah(item.menuItem.price)}</p>
                  </div>
                  <p className="font-bold text-primary dark:text-foreground">{formatRupiah(item.quantity * item.menuItem.price)}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-border pt-3 space-y-1">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatRupiah(receipt.subtotal)}</span></div>
              {receipt.discount > 0 && <div className="flex justify-between text-destructive"><span>Diskon</span><span>-{formatRupiah(receipt.discount)}</span></div>}
              <div className="flex justify-between font-bold text-primary dark:text-foreground text-sm pt-1 border-t border-dashed border-border mt-1">
                <span>TOTAL</span><span>{formatRupiah(receipt.total)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground pt-1">
                <span>{receipt.paymentMethod === "tunai" ? "Tunai" : receipt.paymentMethod === "qris" ? "QRIS" : "Transfer"}</span>
                {receipt.paymentMethod === "tunai" && receipt.amountPaid && <span>{formatRupiah(receipt.amountPaid)}</span>}
              </div>
              {receipt.paymentMethod === "tunai" && receipt.change !== undefined && (
                <div className="flex justify-between text-primary dark:text-foreground font-semibold">
                  <span>Kembalian</span><span>{formatRupiah(receipt.change)}</span>
                </div>
              )}
              {receipt.note && (
                <div className="pt-2 text-muted-foreground"><span className="font-medium">Catatan:</span> {receipt.note}</div>
              )}
            </div>

            <p className="text-center text-muted-foreground pt-3 border-t border-dashed border-border mt-3">
              Terima kasih! Sampai jumpa 🙏
            </p>
          </div>

          {/* Action buttons */}
          <div className="p-4 grid grid-cols-3 gap-2">
            <button onClick={handleShare} className="flex flex-col items-center gap-1.5 p-3 bg-secondary rounded-xl active:scale-95 transition-transform">
              <Share2 size={18} className="text-primary dark:text-foreground" />
              <span className="text-xs font-medium text-primary dark:text-foreground">Bagikan</span>
            </button>
            <button onClick={handleCopy} className="flex flex-col items-center gap-1.5 p-3 bg-secondary rounded-xl active:scale-95 transition-transform">
              {copied ? <CheckCircle size={18} className="text-green-600" /> : <Copy size={18} className="text-primary dark:text-foreground" />}
              <span className="text-xs font-medium text-primary dark:text-foreground">{copied ? "Tersalin!" : "Salin"}</span>
            </button>
            <button onClick={handlePrint} className="flex flex-col items-center gap-1.5 p-3 bg-secondary rounded-xl active:scale-95 transition-transform">
              <Printer size={18} className="text-primary dark:text-foreground" />
              <span className="text-xs font-medium text-primary dark:text-foreground">Print</span>
            </button>
          </div>
          <div className="px-4 pb-4">
            <button onClick={onClose} className="w-full py-3.5 bg-primary text-accent font-bold rounded-2xl active:scale-95 transition-transform">
              Order Baru
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
}

export default function Cashier() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"tunai" | "qris" | "transfer">("tunai");
  const [amountPaidStr, setAmountPaidStr] = useState("");
  const [search, setSearch] = useState("");
  const [note, setNote] = useState("");
  const [discountStr, setDiscountStr] = useState("");
  const [showNote, setShowNote] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const { refreshTransactions, refreshInventory } = useAppContext();

  useEffect(() => {
    setMenuItems(AppStorage.getMenuItems().filter(i => i.isActive));
  }, []);

  const todayStr = new Date().toISOString().split("T")[0];
  const orderNumber = `A${String(AppStorage.getOrderCounter(todayStr)).padStart(3, "0")}`;

  const filteredMenu = useMemo(() =>
    search ? menuItems.filter(i => i.name.toLowerCase().includes(search.toLowerCase())) : menuItems,
    [menuItems, search]
  );

  const updateCart = useCallback((item: MenuItem, delta: number) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItem.id === item.id);
      if (existing) {
        const newQty = existing.quantity + delta;
        if (newQty <= 0) return prev.filter(i => i.menuItem.id !== item.id);
        return prev.map(i => i.menuItem.id === item.id ? { ...i, quantity: newQty } : i);
      } else if (delta > 0) {
        return [...prev, { menuItem: item, quantity: delta }];
      }
      return prev;
    });
  }, []);

  const getQty = (id: string) => cart.find(i => i.menuItem.id === id)?.quantity || 0;

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0), [cart]);
  const discount = parseInt(discountStr.replace(/\D/g, "") || "0");
  const total = Math.max(0, subtotal - discount);
  const totalItems = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const amountPaid = parseInt(amountPaidStr.replace(/\D/g, "") || "0");
  const change = Math.max(0, amountPaid - total);
  const isReadyToPay = paymentMethod !== "tunai" || amountPaid >= total;

  const clearCart = () => {
    setCart([]);
    setNote("");
    setDiscountStr("");
    setSearch("");
  };

  const handleCheckout = () => {
    if (!isReadyToPay || cart.length === 0) return;

    const tx: Transaction = {
      id: crypto.randomUUID(),
      orderNumber,
      date: new Date().toISOString(),
      items: cart,
      total,
      paymentMethod,
      amountPaid: paymentMethod === "tunai" ? amountPaid : undefined,
      change: paymentMethod === "tunai" ? change : undefined,
    };

    AppStorage.addTransaction(tx);
    AppStorage.incrementOrderCounter(todayStr);
    refreshTransactions();
    AppStorage.deductStockForTransaction(cart);
    refreshInventory();

    const receiptData: ReceiptData = {
      businessName: AppStorage.getBusinessName(),
      businessAddress: AppStorage.getAddress(),
      orderNumber,
      date: tx.date,
      shift: getShiftLabel(),
      items: cart,
      note,
      discount,
      subtotal,
      total,
      paymentMethod,
      amountPaid: paymentMethod === "tunai" ? amountPaid : undefined,
      change: paymentMethod === "tunai" ? change : undefined,
    };

    setReceipt(receiptData);
    setCart([]);
    setNote("");
    setDiscountStr("");
    setAmountPaidStr("");
    setPaymentMethod("tunai");
    setShowPayment(false);
  };

  const quickAmounts = [total, Math.ceil(total / 5000) * 5000, Math.ceil(total / 10000) * 10000, Math.ceil(total / 50000) * 50000]
    .filter((v, i, a) => v >= total && a.indexOf(v) === i).slice(0, 4);

  return (
    <Layout>
      {/* Header */}
      <div className="bg-primary text-white sticky top-0 z-10 shadow-md">
        <div className="flex justify-between items-center px-4 pt-4 pb-2">
          <div>
            <p className="text-[10px] text-white/50 uppercase tracking-widest font-medium">NO. ORDER</p>
            <h1 className="text-2xl font-bold text-accent leading-none">{orderNumber}</h1>
          </div>
          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button onClick={clearCart} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center active:bg-white/20">
                <Trash2 size={16} />
              </button>
            )}
            <div className="text-right">
              <p className="text-[10px] text-white/50 uppercase tracking-widest font-medium">TOTAL</p>
              <h2 className="text-xl font-bold leading-none">{formatRupiah(total)}</h2>
            </div>
          </div>
        </div>
        {/* Search */}
        <div className="px-4 pb-3 relative">
          <Search size={15} className="absolute left-7 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari menu..."
            className="w-full bg-white/10 text-white placeholder:text-white/40 rounded-xl pl-8 pr-4 py-2 text-sm outline-none focus:bg-white/20 transition-colors"
          />
        </div>
      </div>

      {/* Menu grid */}
      <div className="flex-1 p-3 grid grid-cols-2 gap-3 pb-36 overflow-y-auto">
        {filteredMenu.length === 0 ? (
          <div className="col-span-2 flex flex-col items-center justify-center h-32 text-muted-foreground">
            <Search size={32} className="mb-2 opacity-20" />
            <p className="text-sm">Menu tidak ditemukan</p>
          </div>
        ) : filteredMenu.map(item => {
          const qty = getQty(item.id);
          return (
            <motion.div
              key={item.id}
              layout
              className={`bg-white dark:bg-card rounded-xl p-3 border-2 transition-all flex flex-col justify-between min-h-[130px] ${qty > 0 ? "border-accent shadow-md" : "border-border shadow-sm"}`}
            >
              <div>
                <h3 className="font-bold text-sm leading-tight text-primary dark:text-foreground">{item.name}</h3>
                <p className="text-accent font-bold mt-1 text-sm">{formatRupiah(item.price)}</p>
              </div>
              {qty === 0 ? (
                <button
                  onClick={() => updateCart(item, 1)}
                  className="w-full py-2 bg-secondary text-primary dark:text-foreground font-semibold rounded-lg text-sm active:scale-95 transition-transform mt-2"
                >
                  + Tambah
                </button>
              ) : (
                <div className="flex items-center justify-between bg-primary text-white rounded-lg p-1 mt-2">
                  <button onClick={() => updateCart(item, -1)} className="w-8 h-8 flex items-center justify-center rounded-md bg-white/10 active:bg-white/20">
                    <Minus size={16} />
                  </button>
                  <span className="font-bold text-base w-8 text-center">{qty}</span>
                  <button onClick={() => updateCart(item, 1)} className="w-8 h-8 flex items-center justify-center rounded-md bg-accent text-primary active:bg-accent/80">
                    <Plus size={16} />
                  </button>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Cart FAB */}
      <AnimatePresence>
        {totalItems > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-16 left-0 right-0 max-w-md mx-auto px-4 z-40"
          >
            {/* Note & discount toggles */}
            <div className="flex gap-2 mb-2 justify-end">
              <button
                onClick={() => setShowNote(!showNote)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${showNote ? "bg-accent text-primary" : "bg-white dark:bg-card border border-border text-muted-foreground"}`}
              >
                <StickyNote size={12} /> Catatan
              </button>
              <button
                onClick={() => { const d = discountStr ? "" : "0"; setDiscountStr(d); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${discount > 0 ? "bg-accent text-primary" : "bg-white dark:bg-card border border-border text-muted-foreground"}`}
              >
                <Tag size={12} /> Diskon
              </button>
            </div>
            {showNote && (
              <input
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Catatan pesanan (opsional)..."
                className="w-full bg-white dark:bg-card border border-border rounded-xl px-4 py-2.5 text-sm text-primary dark:text-foreground mb-2 outline-none focus:border-accent"
              />
            )}
            <button
              onClick={() => setShowPayment(true)}
              className="w-full bg-accent text-primary shadow-xl rounded-2xl p-4 flex items-center justify-between active:scale-95 transition-transform"
            >
              <div className="flex items-center gap-3">
                <div className="bg-primary text-accent w-10 h-10 rounded-full flex items-center justify-center font-bold">{totalItems}</div>
                <div className="text-left">
                  <p className="font-bold text-lg leading-none">Bayar Pesanan</p>
                  <p className="text-sm opacity-80 font-medium">{formatRupiah(total)}{discount > 0 && ` (hemat ${formatRupiah(discount)})`}</p>
                </div>
              </div>
              <ShoppingBag size={24} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment sheet */}
      <AnimatePresence>
        {showPayment && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-primary/60 backdrop-blur-sm z-50 max-w-md mx-auto" onClick={() => setShowPayment(false)} />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-white dark:bg-card rounded-t-3xl max-w-md mx-auto z-50 flex flex-col max-h-[92vh]"
            >
              <div className="p-4 flex justify-between items-center border-b border-border">
                <h2 className="font-bold text-lg text-primary dark:text-foreground">Pembayaran</h2>
                <button onClick={() => setShowPayment(false)} className="p-2 bg-secondary rounded-full">
                  <X size={20} />
                </button>
              </div>

              <div className="overflow-y-auto p-4 space-y-5">
                {/* Order summary */}
                <div className="bg-secondary rounded-2xl p-4 space-y-2">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Ringkasan Pesanan</p>
                  {cart.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-primary dark:text-foreground">{item.quantity}x {item.menuItem.name}</span>
                      <span className="font-medium text-primary dark:text-foreground">{formatRupiah(item.quantity * item.menuItem.price)}</span>
                    </div>
                  ))}
                  {discount > 0 && (
                    <div className="flex justify-between text-sm text-destructive pt-1 border-t border-border">
                      <span>Diskon</span><span>-{formatRupiah(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-primary dark:text-foreground pt-2 border-t border-border text-lg">
                    <span>Total</span><span>{formatRupiah(total)}</span>
                  </div>
                </div>

                {/* Discount input */}
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Diskon Manual</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">Rp</span>
                    <input
                      type="text" inputMode="numeric"
                      value={discountStr}
                      onChange={e => { const v = e.target.value.replace(/\D/g, ""); setDiscountStr(v ? parseInt(v).toLocaleString("id-ID") : ""); }}
                      className="w-full bg-white dark:bg-secondary border-2 border-border focus:border-accent outline-none rounded-xl py-3 pl-12 pr-4 font-semibold transition-colors"
                      placeholder="0"
                    />
                  </div>
                </div>

                {/* Payment method */}
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Metode Pembayaran</label>
                  <div className="grid grid-cols-3 gap-2 bg-secondary p-1 rounded-xl">
                    {(["tunai", "qris", "transfer"] as const).map(method => (
                      <button
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2.5 text-sm font-semibold rounded-lg capitalize transition-colors ${paymentMethod === method ? "bg-white dark:bg-card shadow text-primary dark:text-foreground" : "text-muted-foreground"}`}
                      >
                        {method === "tunai" ? "💵 Tunai" : method === "qris" ? "📱 QRIS" : "🏦 Transfer"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cash input */}
                {paymentMethod === "tunai" && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Uang Diterima</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">Rp</span>
                        <input
                          type="text" inputMode="numeric"
                          value={amountPaidStr}
                          onChange={e => { const val = e.target.value.replace(/\D/g, ""); setAmountPaidStr(val ? parseInt(val).toLocaleString("id-ID") : ""); }}
                          className="w-full bg-white dark:bg-secondary border-2 border-border focus:border-accent outline-none rounded-xl py-3 pl-12 pr-4 font-bold text-xl transition-colors"
                          placeholder="0"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {quickAmounts.map(amt => (
                        <button
                          key={amt}
                          onClick={() => setAmountPaidStr(amt.toLocaleString("id-ID"))}
                          className="py-2.5 border border-border rounded-xl font-semibold text-primary dark:text-foreground active:bg-secondary text-sm transition-colors"
                        >
                          {formatRupiah(amt)}
                        </button>
                      ))}
                    </div>
                    {amountPaid > 0 && (
                      <div className={`p-4 rounded-xl flex justify-between items-center ${amountPaid >= total ? "bg-accent/20 border border-accent/50" : "bg-destructive/10 border border-destructive/20"}`}>
                        <span className="font-semibold text-primary dark:text-foreground">Kembalian</span>
                        <span className={`font-bold text-xl ${amountPaid >= total ? "text-primary dark:text-foreground" : "text-destructive"}`}>
                          {amountPaid >= total ? formatRupiah(change) : "Kurang " + formatRupiah(total - amountPaid)}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Note preview */}
                {note && (
                  <div className="flex items-start gap-2 text-sm text-muted-foreground bg-secondary rounded-xl p-3">
                    <StickyNote size={14} className="shrink-0 mt-0.5" />
                    <span>{note}</span>
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-border mt-auto bg-white dark:bg-card pb-safe">
                <button
                  onClick={handleCheckout}
                  disabled={!isReadyToPay || cart.length === 0}
                  className="w-full py-4 rounded-2xl font-bold text-lg transition-all active:scale-95 flex justify-center disabled:opacity-50 disabled:active:scale-100 bg-primary text-accent"
                >
                  Selesaikan Pembayaran · {formatRupiah(total)}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Receipt modal */}
      <AnimatePresence>
        {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
      </AnimatePresence>
    </Layout>
  );
}
