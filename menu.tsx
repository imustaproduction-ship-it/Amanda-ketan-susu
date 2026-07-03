import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { AppStorage, MenuItem, Recipe, RecipeIngredient, InventoryItem } from "@/lib/storage";
import { useAppContext } from "@/context/AppContext";
import { formatRupiah } from "@/lib/utils";
import { toast } from "sonner";
import { Search, Plus, Pencil, Trash2, X, Image as ImageIcon, ChevronDown, ChevronUp, BookOpen, Package } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

type MenuItemWithImage = MenuItem & { image?: string };

export default function MenuPage() {
  const { inventoryItems } = useAppContext();
  const [items, setItems] = useState<MenuItemWithImage[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [search, setSearch] = useState("");
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formImage, setFormImage] = useState<string | null>(null);

  // Recipe toggle state
  const [expandedRecipeId, setExpandedRecipeId] = useState<string | null>(null);

  useEffect(() => {
    setItems(AppStorage.getMenuItems() as MenuItemWithImage[]);
    setRecipes(AppStorage.getRecipes());
  }, []);

  const filteredItems = items.filter(item => item.name.toLowerCase().includes(search.toLowerCase()));

  const handleToggleActive = (id: string) => {
    const newItems = items.map(item => item.id === id ? { ...item, isActive: !item.isActive } : item);
    setItems(newItems);
    AppStorage.setMenuItems(newItems);
  };

  const handleDelete = (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus menu ini?")) {
      const newItems = items.filter(item => item.id !== id);
      setItems(newItems);
      AppStorage.setMenuItems(newItems);
      
      const newRecipes = recipes.filter(r => r.menuItemId !== id);
      setRecipes(newRecipes);
      AppStorage.setRecipes(newRecipes);
      toast.success("Menu berhasil dihapus");
    }
  };

  const handleOpenModal = (item?: MenuItemWithImage) => {
    if (item) {
      setEditingId(item.id);
      setFormName(item.name);
      setFormPrice(item.price.toString());
      setFormImage(item.image || null);
    } else {
      setEditingId(null);
      setFormName("");
      setFormPrice("");
      setFormImage(null);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Ukuran file maksimal 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveMenu = () => {
    if (!formName.trim()) {
      toast.error("Nama menu wajib diisi");
      return;
    }

    const price = parseInt(formPrice.replace(/\D/g, ""));
    if (isNaN(price) || price <= 0) {
      toast.error("Harga tidak valid");
      return;
    }

    let newItems = [...items];
    if (editingId) {
      newItems = newItems.map(item => 
        item.id === editingId 
          ? { ...item, name: formName, price, image: formImage || undefined } 
          : item
      );
      toast.success("Menu berhasil diperbarui");
    } else {
      const newItem: MenuItemWithImage = {
        id: crypto.randomUUID(),
        name: formName,
        price,
        isActive: true,
        image: formImage || undefined
      };
      newItems.push(newItem);
      
      // Auto create empty recipe
      const newRecipes = [...recipes, { menuItemId: newItem.id, ingredients: [] }];
      setRecipes(newRecipes);
      AppStorage.setRecipes(newRecipes);
      
      toast.success("Menu baru berhasil ditambahkan");
    }

    setItems(newItems);
    AppStorage.setMenuItems(newItems);
    handleCloseModal();
  };

  // Recipe handlers
  const updateRecipe = (menuItemId: string, ingredients: RecipeIngredient[]) => {
    const newRecipes = recipes.map(r => r.menuItemId === menuItemId ? { ...r, ingredients } : r);
    setRecipes(newRecipes);
    AppStorage.setRecipes(newRecipes);
  };

  const addIngredient = (menuItemId: string, inventoryItemId: string) => {
    if (!inventoryItemId) return;
    const recipe = recipes.find(r => r.menuItemId === menuItemId) || { menuItemId, ingredients: [] };
    if (recipe.ingredients.some(i => i.inventoryItemId === inventoryItemId)) return; // Already exists
    
    updateRecipe(menuItemId, [...recipe.ingredients, { inventoryItemId, amount: 1 }]);
  };

  const updateIngredientAmount = (menuItemId: string, inventoryItemId: string, amount: number) => {
    if (amount <= 0) return;
    const recipe = recipes.find(r => r.menuItemId === menuItemId);
    if (!recipe) return;
    
    updateRecipe(menuItemId, recipe.ingredients.map(i => i.inventoryItemId === inventoryItemId ? { ...i, amount } : i));
  };

  const removeIngredient = (menuItemId: string, inventoryItemId: string) => {
    const recipe = recipes.find(r => r.menuItemId === menuItemId);
    if (!recipe) return;
    
    updateRecipe(menuItemId, recipe.ingredients.filter(i => i.inventoryItemId !== inventoryItemId));
  };

  return (
    <Layout>
      <div className="bg-primary text-white p-4 sticky top-0 z-10 shadow-md">
        <h1 className="text-xl font-bold text-accent">Manajemen Menu</h1>
        <div className="mt-4 relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input 
            type="text"
            placeholder="Cari menu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/10 border border-white/20 rounded-xl py-2 pl-10 pr-4 text-white placeholder:text-white/50 focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="p-4">
        <button 
          onClick={() => handleOpenModal()}
          className="w-full bg-accent text-primary font-bold py-3 rounded-xl flex items-center justify-center gap-2 mb-6 active:scale-95 transition-transform"
        >
          <Plus size={20} />
          Tambah Menu Baru
        </button>

        {filteredItems.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <BookOpen size={48} className="mx-auto mb-3 opacity-20" />
            <p>Tidak ada menu yang ditemukan</p>
          </div>
        ) : (
          <div className="space-y-4 pb-20">
            {filteredItems.map(item => {
              const recipe = recipes.find(r => r.menuItemId === item.id);
              const isExpanded = expandedRecipeId === item.id;
              
              return (
                <div key={item.id} className={`bg-white rounded-2xl border ${!item.isActive ? 'border-border opacity-70' : 'border-border shadow-sm'} overflow-hidden`}>
                  <div className="p-4 flex gap-3">
                    <div className="w-16 h-16 rounded-xl bg-secondary flex items-center justify-center overflow-hidden border border-border shrink-0">
                      {item.image ? (
                        <img src={item.image} className="w-full h-full object-cover" alt={item.name} />
                      ) : (
                        <ImageIcon size={24} className="text-muted-foreground/50" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-primary leading-tight">{item.name}</h3>
                        <div 
                          onClick={() => handleToggleActive(item.id)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-secondary text-muted-foreground'}`}
                        >
                          {item.isActive ? 'Aktif' : 'Nonaktif'}
                        </div>
                      </div>
                      <p className="text-accent font-bold text-sm mb-3">{formatRupiah(item.price)}</p>
                      
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleOpenModal(item)}
                          className="flex-1 bg-secondary text-primary py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 active:bg-border"
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(item.id)}
                          className="w-9 h-9 bg-destructive/10 text-destructive rounded-lg flex items-center justify-center active:bg-destructive/20"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="border-t border-border">
                    <button 
                      onClick={() => setExpandedRecipeId(isExpanded ? null : item.id)}
                      className="w-full p-3 flex items-center justify-between bg-secondary/30 text-sm font-medium text-primary active:bg-secondary/50"
                    >
                      <span className="flex items-center gap-2">
                        <Package size={16} className="text-muted-foreground" />
                        Resep ({recipe?.ingredients.length || 0} bahan)
                      </span>
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    
                    {isExpanded && (
                      <div className="p-4 bg-secondary/10">
                        {recipe?.ingredients.length === 0 ? (
                          <p className="text-xs text-muted-foreground text-center mb-4">Belum ada bahan untuk resep ini</p>
                        ) : (
                          <div className="space-y-2 mb-4">
                            {recipe?.ingredients.map(ing => {
                              const invItem = inventoryItems.find(i => i.id === ing.inventoryItemId);
                              if (!invItem) return null;
                              
                              return (
                                <div key={ing.inventoryItemId} className="flex items-center justify-between bg-white border border-border p-2 rounded-lg text-sm">
                                  <span className="font-medium">{invItem.name}</span>
                                  <div className="flex items-center gap-2">
                                    <input 
                                      type="number" 
                                      value={ing.amount}
                                      onChange={(e) => updateIngredientAmount(item.id, ing.inventoryItemId, parseFloat(e.target.value) || 1)}
                                      className="w-16 border border-border rounded-md px-2 py-1 text-center font-bold text-primary"
                                      min="0.1" step="any"
                                    />
                                    <span className="text-xs text-muted-foreground w-10">{invItem.unit}</span>
                                    <button 
                                      onClick={() => removeIngredient(item.id, ing.inventoryItemId)}
                                      className="text-destructive p-1"
                                    >
                                      <X size={14} />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        
                        <div className="flex gap-2">
                          <select 
                            id={`add-ing-${item.id}`}
                            className="flex-1 border border-border rounded-lg px-2 text-sm bg-white"
                            defaultValue=""
                          >
                            <option value="" disabled>Pilih bahan...</option>
                            {inventoryItems
                              .filter(i => !recipe?.ingredients.some(ing => ing.inventoryItemId === i.id))
                              .map(i => (
                                <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>
                              ))
                            }
                          </select>
                          <button 
                            onClick={() => {
                              const select = document.getElementById(`add-ing-${item.id}`) as HTMLSelectElement;
                              if (select.value) {
                                addIngredient(item.id, select.value);
                                select.value = "";
                              }
                            }}
                            className="bg-primary text-accent px-3 py-2 rounded-lg text-xs font-bold"
                          >
                            Tambah
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-primary/60 backdrop-blur-sm z-50 max-w-md mx-auto"
              onClick={handleCloseModal}
            />
            <motion.div 
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl max-w-md mx-auto z-50 flex flex-col max-h-[90vh]"
            >
              <div className="p-4 flex justify-between items-center border-b border-border">
                <h2 className="font-bold text-lg text-primary">{editingId ? 'Edit Menu' : 'Tambah Menu Baru'}</h2>
                <button onClick={handleCloseModal} className="p-2 bg-secondary rounded-full">
                  <X size={20} />
                </button>
              </div>
              
              <div className="overflow-y-auto p-4 space-y-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Foto Menu (Opsional)</label>
                  <div className="flex gap-4 items-center">
                    <div className="w-20 h-20 rounded-xl bg-secondary flex items-center justify-center overflow-hidden border border-border shrink-0">
                      {formImage ? <img src={formImage} className="w-full h-full object-cover" /> : <ImageIcon size={28} className="text-muted-foreground/50" />}
                    </div>
                    <div>
                      <label className="cursor-pointer bg-secondary text-primary text-sm font-semibold px-4 py-2 rounded-lg inline-block active:bg-border transition-colors">
                        Pilih Foto
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                      </label>
                      {formImage && <button onClick={() => setFormImage(null)} className="ml-3 text-sm text-destructive font-medium">Hapus</button>}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Nama Menu</label>
                  <input 
                    type="text" 
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-white border-2 border-border focus:border-accent outline-none rounded-xl py-3 px-4 font-bold text-primary transition-colors"
                    placeholder="Misal: Ketan Susu Original"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Harga</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">Rp</span>
                    <input 
                      type="text" 
                      inputMode="numeric"
                      value={formPrice}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "");
                        setFormPrice(val ? parseInt(val).toLocaleString("id-ID") : "");
                      }}
                      className="w-full bg-white border-2 border-border focus:border-accent outline-none rounded-xl py-3 pl-12 pr-4 font-bold text-primary transition-colors"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-border mt-auto bg-white pb-safe">
                <button
                  onClick={handleSaveMenu}
                  className="w-full py-4 rounded-2xl font-bold text-lg transition-all active:scale-95 flex justify-center bg-primary text-accent"
                >
                  Simpan Menu
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Layout>
  );
}
