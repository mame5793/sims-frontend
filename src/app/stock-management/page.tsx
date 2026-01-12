"use client";
import React, { useState, useEffect } from 'react';
import { useInventoryStore } from '@/store/useInventoryStore';
import StockDetailsPanel from './StockDetailsPanel';
import { Search, AlertTriangle, Package, Layers, ChevronRight } from 'lucide-react';

export default function StockManagementPage() {
  const { products, fetchProducts, fetchProductHistory, loading } = useInventoryStore();
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleSelectProduct = (product: any) => {
    setSelectedProduct(product);
    fetchProductHistory(product.id);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-[#F8FAFC] overflow-hidden">
      
      <div className="w-full lg:w-96 bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-xl shadow-slate-200/50 z-10">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-xl font-black text-slate-900 tracking-tighter flex items-center gap-2 uppercase">
            <Layers size={22} className="text-indigo-600" />
            Stock Ledger
          </h2>
          <div className="relative mt-5">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text"
              placeholder="Search SKU or Product..."
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold focus:ring-4 ring-indigo-500/5 focus:bg-white outline-none transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        
        <div className="overflow-y-auto flex-1 custom-scrollbar">
          {filteredProducts.map(p => (
            <button 
              key={p.id} 
              onClick={() => handleSelectProduct(p)}
              className={`w-full text-left p-5 border-b border-slate-50 transition-all flex items-center justify-between group ${
                selectedProduct?.id === p.id 
                ? 'bg-indigo-600 shadow-lg shadow-indigo-100' 
                : 'hover:bg-slate-50'
              }`}
            >
              <div className="min-w-0">
                <p className={`text-sm font-black truncate ${selectedProduct?.id === p.id ? 'text-white' : 'text-slate-800'}`}>
                  {p.name}
                </p>
                <p className={`text-[10px] font-bold tracking-widest mt-0.5 ${selectedProduct?.id === p.id ? 'text-indigo-200' : 'text-slate-400'}`}>
                  {p.sku}
                </p>
              </div>
              
              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <p className={`text-xs font-black ${
                    selectedProduct?.id === p.id ? 'text-white' : 
                    p.currentStock <= p.minStock ? 'text-rose-500' : 'text-slate-700'
                  }`}>
                    {p.currentStock}
                  </p>
                  {p.currentStock <= p.minStock && (
                    <div className="h-1 w-full bg-rose-400 rounded-full mt-1" />
                  )}
                </div>
                <ChevronRight size={16} className={`${selectedProduct?.id === p.id ? 'text-white' : 'text-slate-200 group-hover:text-slate-400'} transition-colors`} />
              </div>
            </button>
          ))}
        </div>
      </div>


      <div className="flex-1 overflow-y-auto bg-[#F8FAFC] p-6 lg:p-12 custom-scrollbar">
        {selectedProduct ? (
          <div className="max-w-4xl mx-auto">
            <StockDetailsPanel product={selectedProduct} />
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center py-20 animate-in fade-in duration-700">
            <div className="w-24 h-24 bg-white rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center justify-center mb-6">
              <Package size={40} className="text-slate-200" />
            </div>
            <h3 className="text-lg font-black text-slate-800 tracking-tight">INVENTORY COMMAND</h3>
            <p className="text-sm text-slate-400 font-medium max-w-xs mt-2">
              Select an item from the sidebar to adjust stock levels, update pricing, and view movement history.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}