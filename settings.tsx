import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useAppContext } from "@/context/AppContext";
import { AppStorage } from "@/lib/storage";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";
import { LogOut, User, Target, Lock, AlertTriangle, ChevronRight, Store, Phone, MapPin, Download, Moon, Sun } from "lucide-react";

export default function Settings() {
  const { operatorName, setOperatorName, cupTarget, setCupTarget, logout, businessName, setBusinessName, businessLogo, setBusinessLogo } = useAppContext();
  const [, setLocation] = useLocation();
  const { theme, setTheme } = useTheme();

  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(operatorName);

  const [isEditingBizName, setIsEditingBizName] = useState(false);
  const [tempBizName, setTempBizName] = useState(businessName);

  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [tempTarget, setTempTarget] = useState(cupTarget.toString());

  const [isEditingOwner, setIsEditingOwner] = useState(false);
  const [tempOwner, setTempOwner] = useState(() => AppStorage.getOwnerName());

  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [tempPhone, setTempPhone] = useState(() => AppStorage.getPhone());

  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [tempAddress, setTempAddress] = useState(() => AppStorage.getAddress());

  const [showPinChange, setShowPinChange] = useState(false);
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  const [morningStart, setMorningStart] = useState(() => AppStorage.getMorningShiftStart());
  const [morningEnd, setMorningEnd] = useState(() => AppStorage.getMorningShiftEnd());
  const [eveningStart, setEveningStart] = useState(() => AppStorage.getEveningShiftStart());
  const [eveningEnd, setEveningEnd] = useState(() => AppStorage.getEveningShiftEnd());

  const inputClass = "flex-1 border border-border rounded-xl px-3 py-2.5 text-primary dark:text-foreground font-medium focus:border-accent outline-none bg-white dark:bg-secondary";
  const rowIcon = (Icon: React.ElementType) => (
    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary dark:text-foreground"><Icon size={20} /></div>
  );

  const handleSaveName = () => { if (tempName.trim()) { setOperatorName(tempName.trim()); setIsEditingName(false); toast.success("Nama operator diubah"); } };
  const handleSaveBizName = () => { if (tempBizName.trim()) { setBusinessName(tempBizName.trim()); setIsEditingBizName(false); toast.success("Nama usaha diubah"); } };
  const handleSaveOwner = () => { AppStorage.setOwnerName(tempOwner.trim()); setIsEditingOwner(false); toast.success("Nama pemilik diubah"); };
  const handleSavePhone = () => { AppStorage.setPhone(tempPhone.trim()); setIsEditingPhone(false); toast.success("Nomor HP diubah"); };
  const handleSaveAddress = () => { AppStorage.setAddress(tempAddress.trim()); setIsEditingAddress(false); toast.success("Alamat diubah"); };
  const handleSaveTarget = () => { const val = parseInt(tempTarget); if (!isNaN(val) && val > 0) { setCupTarget(val); setIsEditingTarget(false); toast.success("Target harian diubah"); } };
  const handleSaveShifts = () => { AppStorage.setMorningShiftStart(morningStart); AppStorage.setMorningShiftEnd(morningEnd); AppStorage.setEveningShiftStart(eveningStart); AppStorage.setEveningShiftEnd(eveningEnd); toast.success("Waktu shift disimpan"); };

  const handleChangePin = () => {
    if (currentPin !== AppStorage.getPin()) { toast.error("PIN saat ini salah"); return; }
    if (newPin.length !== 6) { toast.error("PIN baru harus 6 digit"); return; }
    if (newPin !== confirmPin) { toast.error("Konfirmasi PIN tidak cocok"); return; }
    AppStorage.setPin(newPin);
    setCurrentPin(""); setNewPin(""); setConfirmPin("");
    setShowPinChange(false);
    toast.success("PIN berhasil diubah");
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("Ukuran file maksimal 2MB"); return; }
    const reader = new FileReader();
    reader.onloadend = () => { setBusinessLogo(reader.result as string); toast.success("Logo usaha diubah"); };
    reader.readAsDataURL(file);
  };

  const handleLogout = () => { logout(); setLocation("/login"); };

  const handleClearData = () => {
    if (confirm("PERINGATAN: Semua data transaksi dan menu akan dihapus. Lanjutkan?")) {
      if (confirm("Anda yakin? Tindakan ini tidak bisa dibatalkan.")) {
        AppStorage.clearAllData(); logout(); setLocation("/login");
        toast.success("Semua data berhasil dihapus");
      }
    }
  };

  const SectionCard = ({ children }: { children: React.ReactNode }) => (
    <div className="bg-white dark:bg-card border border-border rounded-2xl overflow-hidden shadow-sm">{children}</div>
  );

  const RowItem = ({ icon, label, value, onClick, last }: { icon: React.ElementType; label: string; value: string; onClick: () => void; last?: boolean }) => (
    <button onClick={onClick} className={`w-full p-4 flex items-center justify-between text-left active:bg-secondary transition-colors ${last ? "" : "border-b border-border"}`}>
      <div className="flex items-center gap-3">
        {rowIcon(icon)}
        <div><p className="text-xs font-medium text-muted-foreground">{label}</p><p className="font-bold text-primary dark:text-foreground">{value || "-"}</p></div>
      </div>
      <ChevronRight size={18} className="text-muted-foreground" />
    </button>
  );

  const EditRow = ({ value, onChange, onSave, onCancel, last }: { value: string; onChange: (v: string) => void; onSave: () => void; onCancel: () => void; last?: boolean }) => (
    <div className={`p-4 ${last ? "" : "border-b border-border"}`}>
      <div className="flex gap-2">
        <input value={value} onChange={e => onChange(e.target.value)} className={inputClass} autoFocus />
        <button onClick={onSave} className="bg-primary text-accent px-4 font-bold rounded-xl">Simpan</button>
        <button onClick={onCancel} className="bg-secondary text-primary dark:text-foreground px-3 font-semibold rounded-xl text-sm">Batal</button>
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="bg-primary text-white p-4 sticky top-0 z-10 shadow-md">
        <h1 className="text-xl font-bold text-accent">Pengaturan</h1>
      </div>

      <div className="flex-1 p-4 pb-24 space-y-6">

        {/* Bisnis */}
        <section>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-1">Bisnis</p>
          <SectionCard>
            {/* Logo */}
            <div className="p-4 border-b border-border flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-secondary flex items-center justify-center overflow-hidden border border-border">
                {businessLogo ? <img src={businessLogo} className="w-full h-full object-cover" alt="logo" /> : <Store size={28} className="text-muted-foreground" />}
              </div>
              <div className="flex-1">
                <p className="font-bold text-primary dark:text-foreground text-sm">Logo Usaha</p>
                <p className="text-xs text-muted-foreground mb-2">JPG, PNG (maks 2MB)</p>
                <div className="flex gap-2">
                  <label className="cursor-pointer bg-secondary text-primary dark:text-foreground text-xs font-semibold px-3 py-1.5 rounded-lg inline-block active:bg-border transition-colors">
                    Pilih Foto <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                  </label>
                  {businessLogo && <button onClick={() => setBusinessLogo(null)} className="text-xs text-destructive font-medium">Hapus</button>}
                </div>
              </div>
            </div>

            {/* Nama Usaha */}
            {isEditingBizName ? (
              <EditRow value={tempBizName} onChange={setTempBizName} onSave={handleSaveBizName} onCancel={() => setIsEditingBizName(false)} />
            ) : (
              <RowItem icon={Store} label="Nama Usaha" value={businessName} onClick={() => { setTempBizName(businessName); setIsEditingBizName(true); }} />
            )}

            {/* Nama Pemilik */}
            {isEditingOwner ? (
              <EditRow value={tempOwner} onChange={setTempOwner} onSave={handleSaveOwner} onCancel={() => setIsEditingOwner(false)} />
            ) : (
              <RowItem icon={User} label="Nama Pemilik" value={AppStorage.getOwnerName()} onClick={() => setIsEditingOwner(true)} />
            )}

            {/* Nomor HP */}
            {isEditingPhone ? (
              <EditRow value={tempPhone} onChange={setTempPhone} onSave={handleSavePhone} onCancel={() => setIsEditingPhone(false)} />
            ) : (
              <RowItem icon={Phone} label="Nomor HP" value={AppStorage.getPhone()} onClick={() => setIsEditingPhone(true)} />
            )}

            {/* Alamat */}
            {isEditingAddress ? (
              <EditRow value={tempAddress} onChange={setTempAddress} onSave={handleSaveAddress} onCancel={() => setIsEditingAddress(false)} last />
            ) : (
              <RowItem icon={MapPin} label="Alamat" value={AppStorage.getAddress()} onClick={() => setIsEditingAddress(true)} last />
            )}
          </SectionCard>
        </section>

        {/* Profil */}
        <section>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-1">Profil & Target</p>
          <SectionCard>
            {isEditingName ? (
              <EditRow value={tempName} onChange={setTempName} onSave={handleSaveName} onCancel={() => setIsEditingName(false)} />
            ) : (
              <RowItem icon={User} label="Nama Operator" value={operatorName} onClick={() => setIsEditingName(true)} />
            )}
            {isEditingTarget ? (
              <div className="p-4">
                <div className="flex gap-2">
                  <input type="number" value={tempTarget} onChange={e => setTempTarget(e.target.value)} className={inputClass} autoFocus />
                  <button onClick={handleSaveTarget} className="bg-primary text-accent px-4 font-bold rounded-xl">Simpan</button>
                </div>
              </div>
            ) : (
              <RowItem icon={Target} label="Target Penjualan (Gelas)" value={`${cupTarget} gelas / hari`} onClick={() => setIsEditingTarget(true)} last />
            )}
          </SectionCard>
        </section>

        {/* Keamanan */}
        <section>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-1">Keamanan</p>
          <SectionCard>
            {!showPinChange ? (
              <button onClick={() => setShowPinChange(true)} className="w-full p-4 flex items-center justify-between text-left active:bg-secondary transition-colors">
                <div className="flex items-center gap-3">
                  {rowIcon(Lock)}
                  <div><p className="font-bold text-primary dark:text-foreground">Ubah PIN Akses</p><p className="text-xs text-muted-foreground">Ganti PIN 6 digit Anda</p></div>
                </div>
                <ChevronRight size={18} className="text-muted-foreground" />
              </button>
            ) : (
              <div className="p-4 space-y-3">
                <p className="font-bold text-primary dark:text-foreground">Ubah PIN</p>
                {[
                  { label: "PIN Saat Ini", value: currentPin, setter: setCurrentPin },
                  { label: "PIN Baru (6 digit)", value: newPin, setter: setNewPin },
                  { label: "Konfirmasi PIN Baru", value: confirmPin, setter: setConfirmPin },
                ].map(({ label, value, setter }) => (
                  <div key={label}>
                    <p className="text-xs text-muted-foreground mb-1">{label}</p>
                    <input type="password" inputMode="numeric" maxLength={6} value={value} onChange={e => setter(e.target.value.replace(/\D/g, "").slice(0, 6))} className="w-full border border-border rounded-xl px-4 py-3 font-mono text-lg tracking-widest font-bold focus:border-accent outline-none bg-white dark:bg-secondary" placeholder="••••••" />
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <button onClick={() => { setShowPinChange(false); setCurrentPin(""); setNewPin(""); setConfirmPin(""); }} className="flex-1 py-3 border border-border rounded-xl font-semibold text-muted-foreground">Batal</button>
                  <button onClick={handleChangePin} className="flex-1 py-3 bg-primary text-accent rounded-xl font-bold">Simpan PIN</button>
                </div>
              </div>
            )}
          </SectionCard>
        </section>

        {/* Waktu Shift */}
        <section>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-1">Waktu Shift</p>
          <SectionCard>
            <div className="p-4 border-b border-border">
              <p className="text-sm font-bold text-primary dark:text-foreground mb-3">Shift Pagi</p>
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-xs text-muted-foreground mb-1">Mulai</p><input type="time" value={morningStart} onChange={e => setMorningStart(e.target.value)} className="w-full border border-border rounded-xl px-3 py-2.5 text-primary dark:text-foreground font-medium focus:border-accent outline-none bg-white dark:bg-secondary" /></div>
                <div><p className="text-xs text-muted-foreground mb-1">Selesai</p><input type="time" value={morningEnd} onChange={e => setMorningEnd(e.target.value)} className="w-full border border-border rounded-xl px-3 py-2.5 text-primary dark:text-foreground font-medium focus:border-accent outline-none bg-white dark:bg-secondary" /></div>
              </div>
            </div>
            <div className="p-4 border-b border-border">
              <p className="text-sm font-bold text-primary dark:text-foreground mb-3">Shift Malam</p>
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-xs text-muted-foreground mb-1">Mulai</p><input type="time" value={eveningStart} onChange={e => setEveningStart(e.target.value)} className="w-full border border-border rounded-xl px-3 py-2.5 text-primary dark:text-foreground font-medium focus:border-accent outline-none bg-white dark:bg-secondary" /></div>
                <div><p className="text-xs text-muted-foreground mb-1">Selesai</p><input type="time" value={eveningEnd} onChange={e => setEveningEnd(e.target.value)} className="w-full border border-border rounded-xl px-3 py-2.5 text-primary dark:text-foreground font-medium focus:border-accent outline-none bg-white dark:bg-secondary" /></div>
              </div>
            </div>
            <div className="p-4">
              <button onClick={handleSaveShifts} className="w-full py-3 bg-primary text-accent font-bold rounded-xl active:scale-95 transition-transform">Simpan Waktu Shift</button>
            </div>
          </SectionCard>
        </section>

        {/* Tampilan */}
        <section>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-1">Tampilan</p>
          <SectionCard>
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {rowIcon(theme === "dark" ? Moon : Sun)}
                <div>
                  <p className="font-bold text-primary dark:text-foreground">Mode Tampilan</p>
                  <p className="text-xs text-muted-foreground">{theme === "dark" ? "Mode Gelap aktif" : "Mode Terang aktif"}</p>
                </div>
              </div>
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className={`w-14 h-7 rounded-full transition-colors relative ${theme === "dark" ? "bg-accent" : "bg-secondary border border-border"}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white shadow-sm absolute top-1 transition-transform ${theme === "dark" ? "translate-x-8" : "translate-x-1"}`} />
              </button>
            </div>
          </SectionCard>
        </section>

        {/* Sistem */}
        <section>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-1">Sistem</p>
          <div className="space-y-3">
            <Link href="/backup" className="w-full bg-white dark:bg-card border border-border rounded-2xl p-4 flex items-center justify-center gap-2 font-bold text-primary dark:text-foreground active:bg-secondary transition-colors shadow-sm">
              <Download size={20} /> Backup & Restore Data
            </Link>
            <button onClick={handleLogout} className="w-full bg-white dark:bg-card border border-border rounded-2xl p-4 flex items-center justify-center gap-2 font-bold text-primary dark:text-foreground active:bg-secondary transition-colors shadow-sm">
              <LogOut size={20} /> Keluar / Ganti Shift
            </button>
            <button onClick={handleClearData} className="w-full bg-destructive/10 border border-destructive/20 rounded-2xl p-4 flex items-center justify-center gap-2 font-bold text-destructive active:bg-destructive/20 transition-colors shadow-sm">
              <AlertTriangle size={20} /> Hapus Semua Data
            </button>
          </div>
        </section>

        <div className="text-center pt-2">
          <p className="text-xs font-medium text-muted-foreground">Kasir Ketan Susu Amanda v1.0.0</p>
          <p className="text-xs text-muted-foreground/60 mt-1">✓ Berjalan 100% Offline</p>
        </div>
      </div>
    </Layout>
  );
}
