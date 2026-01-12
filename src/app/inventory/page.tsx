"use client";
import { useState, useEffect } from 'react';
import { useInventoryStore } from '@/store/useInventoryStore'; 
import { useAuth } from '@/context/AuthContext'; 
import AddProductModal from '@/components/modals/AddProductModal';
import { 
  Plus, Search, Package, AlertTriangle, Loader2, 
  MoreVertical, RefreshCcw, Edit, Trash2, Eye, Tag, X, History 
} from 'lucide-react';
import { Product } from '@/types';
import EditProductModal from '@/components/modals/EditProductModal';
import { InventoryService } from '@/services/productService';
import { useRouter } from 'next/navigation'; 

export default function InventoryPage() {
  const router = useRouter(); 
  const { products, loading, fetchProducts, deleteProduct: removeProductFromUI } = useInventoryStore();
  const { user } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const uniqueCategories = Array.from(new Set(products.map(p => p.category?.name))).filter(Boolean);
  

  const isCashier = user?.role === 'STAFF';
  const isPrivileged = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const navigateToHistory = (productId: number) => {
    if (!isPrivileged) return; 
    router.push(`/history?id=${productId}`);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchProducts(); 
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleDelete = async (id: number) => {
    if (isCashier) return; 
    if (!confirm("Delete this product?")) return;
    
    try {
      await InventoryService.deleteProduct(id); 
      useInventoryStore.getState().deleteProduct(id); 
    } catch (err) {
      alert("Delete failed");
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLowStock = filterType === "low_stock" ? p.currentStock <= p.minStock : true;
    const matchesCategory = selectedCategory === "all" ? true : p.category?.name === selectedCategory;
    return matchesSearch && matchesLowStock && matchesCategory;
  });

  useEffect(() => {
    const handleClickOutside = () => setActiveDropdown(null);
    if (activeDropdown !== null) {
      window.addEventListener('click', handleClickOutside);
    }
    return () => window.removeEventListener('click', handleClickOutside);
  }, [activeDropdown]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-10 space-y-8 max-w-1400px mx-auto pb-32">
      

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-sm uppercase tracking-widest">
            <Package size={16} />
            <span>Warehouse Inventory</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">Catalog</h1>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={(e) => { e.stopPropagation(); handleRefresh(); }}
            disabled={isRefreshing}
            className="p-2 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:text-blue-600 hover:border-blue-100 transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCcw size={15} className={`${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
          
          {!isCashier && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex-1 md:flex-none bg-blue-600 text-white px-6 py-2 rounded-2xl font-bold shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <Plus size={20} strokeWidth={3} />
              <span>New Item</span>
            </button>
          )}
        </div>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3 relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search by product name or SKU..."
            className="w-full pl-14 pr-6 py-4.5 bg-white border border-slate-200 rounded-1.5rem outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all text-slate-700 font-medium shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select 
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-6 py-4.5 bg-white border border-slate-200 rounded-1.5rem font-bold text-slate-700 outline-none focus:border-blue-500 shadow-sm cursor-pointer appearance-none"
        >
          <option value="all">All Categories</option>
          {uniqueCategories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <select 
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-6 py-4.5 bg-white border border-slate-200 rounded-1.5rem font-bold text-slate-700 outline-none focus:border-blue-500 shadow-sm cursor-pointer appearance-none"
        >
          <option value="all">All Inventory</option>
          <option value="low_stock">Low Stock Alerts</option>
        </select>
      </div>


      <div className="grid grid-cols-1 gap-2 md:hidden">
        {filteredProducts.map((product) => (
          <div key={product.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-4 relative group">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center border border-slate-100">
                  <Tag size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg leading-tight">{product.name}</h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">{product.sku}</p>
                </div>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); setActiveDropdown(activeDropdown === product.id ? null : product.id); }}
                className="p-3 bg-slate-50 rounded-2xl border border-transparent hover:border-slate-200 transition-all"
              >
                <MoreVertical size={20} className="text-slate-500" />
              </button>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Available Stock</p>
                <div className="flex items-center gap-2">
                  <span className={`text-xl font-black ${product.currentStock <= product.minStock ? 'text-red-500' : 'text-slate-800'}`}>
                    {product.currentStock}
                  </span>
                  {product.currentStock <= product.minStock && <AlertTriangle size={16} className="text-red-500 animate-bounce" />}
                </div>
              </div>
              <div className="text-right space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Retail Price</p>
                <p className="text-xl font-black text-blue-600">${product.price.toFixed(2)}</p>
              </div>
            </div>


            {activeDropdown === product.id && (
              <div className="absolute top-16 right-6 w-52 bg-white shadow-2xl border border-slate-100 rounded-2rem z-100 py-2 flex flex-col overflow-hidden animate-in zoom-in-95 fade-in">
                

                {isPrivileged && (
                  <button 
                    onClick={() => navigateToHistory(product.id)}
                    className="flex items-center gap-3 px-6 py-4 text-sm font-bold text-slate-600 hover:bg-slate-50"
                  >
                    <History size={18}/> History
                  </button>
                )}
                
                {!isCashier && (
                  <>
                    <button onClick={() => { setSelectedProduct(product); setIsEditModalOpen(true); }} className="flex items-center gap-3 px-6 py-4 text-sm font-bold text-blue-600 hover:bg-blue-50"><Edit size={18}/> Edit Item</button>
                    <div className="h-px bg-slate-50 mx-4" />
                    <button onClick={() => handleDelete(product.id)} className="flex items-center gap-3 px-6 py-4 text-sm font-bold text-red-500 hover:bg-red-50"><Trash2 size={18}/> Remove</button>
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>


      <div className="hidden md:block bg-white rounded-1rem border border-slate-100 shadow-sm overflow-visible">
        <table className="w-full text-left border-separate border-spacing-0">
          <thead>
            <tr>
              <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Product Info</th>
              <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Category</th>
              <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Stock</th>
              <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Price</th>
              <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredProducts.map((product) => (
              <tr key={product.id} className="group hover:bg-slate-50/50 transition-all">
                <td className="px-10 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center font-bold text-slate-400 group-hover:border-blue-200 transition-colors shadow-sm">
                      {product.name.charAt(0)}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{product.name}</span>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{product.sku}</span>
                    </div>
                  </div>
                </td>
                <td className="px-10 py-6 text-sm font-bold text-slate-600">
                  <span className="bg-slate-100 px-3 py-1.5 rounded-lg">{product.category?.name}</span>
                </td>
                <td className="px-10 py-6">
                  <div className="flex items-center gap-3">
                    {product.currentStock <= product.minStock && <AlertTriangle size={16} className="text-red-500 animate-bounce" />}
                    <span className={`text-base font-black ${product.currentStock <= product.minStock ? "text-red-500" : "text-slate-800"}`}>{product.currentStock}</span>
                  </div>
                </td>
                <td className="px-10 py-6">
                  <span className="font-black text-slate-900 text-base">${product.price.toFixed(2)}</span>
                </td>
                <td className="px-10 py-6 text-right relative">
                  <button 
                    onClick={(e) => { e.stopPropagation(); setActiveDropdown(activeDropdown === product.id ? null : product.id); }}
                    className="p-3 hover:bg-white border border-transparent hover:border-slate-200 rounded-2xl transition-all"
                  >
                    <MoreVertical size={20} className="text-slate-400" />
                  </button>


                  {activeDropdown === product.id && (
                    <div className="absolute right-10 top-16 w-56 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-slate-100 rounded-2rem z-50 py-3 text-left animate-in fade-in slide-in-from-top-2 duration-200">
                      

                      {isPrivileged && (
                        <button 
                          onClick={() => navigateToHistory(product.id)}
                          className="w-full flex items-center gap-3 px-6 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                        >
                          <History size={18}/> History
                        </button>
                      )}
                      
                      {!isCashier && (
                        <>
                          <button onClick={() => { setSelectedProduct(product); setIsEditModalOpen(true); }} className="w-full flex items-center gap-3 px-6 py-3 text-sm font-bold text-blue-600 hover:bg-blue-50"><Edit size={18}/> Edit Product</button>
                          <div className="h-px bg-slate-50 mx-6 my-2" />
                          <button onClick={() => handleDelete(product.id)} className="w-full flex items-center gap-3 px-6 py-3 text-sm font-bold text-red-500 hover:bg-red-50"><Trash2 size={18}/> Delete </button>
                        </>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AddProductModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onRefresh={fetchProducts} />
      <EditProductModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} product={selectedProduct} />
    </div>
  );
}