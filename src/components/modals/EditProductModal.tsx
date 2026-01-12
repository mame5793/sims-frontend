"use client";
import React, { useState, useEffect } from 'react';
import { useInventoryStore } from '@/store/useInventoryStore';

import { X, Save, Loader2 } from 'lucide-react';
import { Product } from '@/types/index';
import { InventoryService } from '@/services/productService';

interface EditProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
}

export default function EditProductModal({ isOpen, onClose, product }: EditProps) {
// Inside EditProductModal.tsx
const { categories, suppliers, fetchLookups, updateProduct } = useInventoryStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<any>(null);

  // Sync form with the product selected in the table
  useEffect(() => {
  // If product is null or doesn't have an ID yet, don't try to set form data
  if (!product || !product.id) return;

  setFormData({
    ...product,
    name: product.name || "",
    sku: product.sku || "",
    price: product.price || 0,
    costPrice: product.costPrice || 0,
    currentStock: product.currentStock || 0,
    minStock: product.minStock || 0,
    categoryId: product.categoryId?.toString() || "",
    supplierId: product.supplierId?.toString() || ""
  });
  
  fetchLookups();
}, [product, fetchLookups]);

  if (!isOpen || !formData) return null;
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!product) return;
  setLoading(true);

  try {
    const res = await InventoryService.updateProduct(product.id, formData);
    
    // Now TypeScript knows res.data has a .product property!
    const updatedData = res.data.product; 
    
    // Update the Zustand store so the UI changes instantly
    updateProduct(updatedData); 
    
    onClose();
  } catch (err) {
    console.error(err);
    alert("Update failed");
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="fixed inset-0 z-150 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center">
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Modify {product?.name}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full"><X /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 overflow-y-auto space-y-6">
          {/* Reuse your input fields from AddProductModal here */}
          <div className="grid grid-cols-2 gap-4">
             <input 
               className="col-span-2 p-4 bg-slate-50 rounded-2xl font-bold"
               value={formData.name} 
               onChange={e => setFormData({...formData, name: e.target.value})} 
             />
             <input 
               type="number" 
               placeholder="Selling Price"
               className="p-4 bg-slate-50 rounded-2xl font-bold"
               value={formData.price} 
               onChange={e => setFormData({...formData, price: e.target.value})} 
             />
          </div>

          <button disabled={loading} className="w-full py-5 bg-blue-600 text-white rounded-2rem font-black flex items-center justify-center gap-2">
            {loading ? <Loader2 className="animate-spin" /> : <Save />}
            Update Product Details
          </button>
        </form>
      </div>
    </div>
  );
}