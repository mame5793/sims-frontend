"use client";
import React, { useState, useEffect } from 'react';
// 1. Updated Import
import { useInventoryStore } from '@/store/useInventoryStore'; 
import api from '@/services/api';
import { 
  X, Loader2, Save, Package, DollarSign, 
  Tag, Truck, AlertCircle, Plus 
} from 'lucide-react';

export default function AddProductModal({ isOpen, onClose, onRefresh }: any) {
  // 2. Use Zustand Store instead of Context
  const { categories, suppliers, fetchLookups } = useInventoryStore();
  const [loading, setLoading] = useState(false);
  
  const [quickAddType, setQuickAddType] = useState<'category' | 'supplier' | null>(null);
  const [newName, setNewName] = useState('');
  const [newContact, setNewContact] = useState(''); 

  const [formData, setFormData] = useState({
    name: '', sku: '', categoryId: '', supplierId: '',
    price: '', costPrice: '', currentStock: '0', minStock: '5'
  });

  // 3. Fetch lookups when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchLookups();
    }
  }, [isOpen, fetchLookups]);

  if (!isOpen) return null;

  const handleQuickAdd = async () => {
    if (!newName.trim()) return;
    setLoading(true);
    try {
      const isCat = quickAddType === 'category';
      const payload = isCat 
        ? { name: newName.trim() } 
        : { name: newName.trim(), contact: newContact.trim() || "No Contact" }; 

      const response = await api.post(isCat ? '/categories' : '/suppliers', payload);

      // 4. Use the Zustand action to refresh data
      await fetchLookups(); 

      if (isCat) {
        setFormData(prev => ({ ...prev, categoryId: response.data.id.toString() }));
      } else {
        setFormData(prev => ({ ...prev, supplierId: response.data.id.toString() }));
      }

      setQuickAddType(null);
      setNewName('');
      setNewContact('');
    } catch (err: any) {
      alert("Error: " + (err.response?.data?.error || "Check if name is unique"));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Logic for building the product...
      await api.post('/products', formData);
      onRefresh(); // This will call fetchProducts in the parent
      onClose();
    } catch (err: any) {
      alert(err.response?.data?.error || "Error saving product");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="fixed inset-0 z-150 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-all animate-in fade-in">
      
     {/* QUICK ADD OVERLAY */}
{quickAddType && (
  <div className="fixed inset-0 z-200 flex items-center justify-center bg-slate-900/40 backdrop-blur-md">
    <div className="
      bg-white
      w-full
      max-w-md
      mx-4
      sm:mx-6
      rounded-3xl
      p-6
      sm:p-8
      shadow-2xl
      border border-white/20
      animate-in zoom-in-95
      max-h-[90vh]
      overflow-y-auto
    ">
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
          <Plus size={20} />
        </div>
        <h3 className="text-lg sm:text-xl font-black text-slate-900 uppercase tracking-tight">
          New {quickAddType}
        </h3>
      </div>

      <p className="text-sm text-slate-500 mb-6 font-medium">
        Please enter the details below.
      </p>

      {/* Form */}
      <div className="space-y-4 mb-8">
        <div>
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1">
            Name
          </label>
          <input
            autoFocus
            className="
              w-full
              px-4 sm:px-5
              py-3 sm:py-4
              bg-slate-50
              border-2 border-transparent
              focus:border-blue-500
              rounded-2xl
              outline-none
              font-bold
            "
            placeholder={`${quickAddType} name...`}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
        </div>

        {/* Supplier contact field */}
        {quickAddType === "supplier" && (
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1">
              Contact Info
            </label>
            <input
              className="
                w-full
                px-4 sm:px-5
                py-3 sm:py-4
                bg-slate-50
                border-2 border-transparent
                focus:border-blue-500
                rounded-2xl
                outline-none
                font-bold
              "
              placeholder="Phone or Email..."
              value={newContact}
              onChange={(e) => setNewContact(e.target.value)}
            />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={() => {
            setQuickAddType(null);
            setNewName("");
            setNewContact("");
          }}
          className="
            w-full
            py-3 sm:py-4
            font-bold
            text-slate-400
            hover:bg-slate-50
            rounded-2xl
            transition-all
          "
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleQuickAdd}
          className="
            w-full
            py-3 sm:py-4
            bg-blue-600
            text-white
            font-black
            rounded-2xl
            shadow-lg shadow-blue-100
            transition-all
            active:scale-95
          "
        >
          Save
        </button>
      </div>
    </div>
  </div>
)}


      {/* MAIN PRODUCT FORM */}
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 md:p-8 border-b border-slate-50 flex justify-between items-center sticky top-0 bg-white z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
              <Package size={24} />
            </div>
            <h2 className="text-xl font-black text-slate-900">Add Product</h2>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-100 rounded-full transition-all"><X size={24}/></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-8 overflow-y-auto space-y-8 custom-scrollbar">
          
          {/* Section 1: Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <Tag size={14} /> Product Details
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input required placeholder="Product Name" className="w-full px-5 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-500 outline-none transition-all" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <input required placeholder="SKU Code" className="w-full px-5 py-4 bg-slate-50 rounded-2xl font-mono text-sm border-2 border-transparent focus:border-blue-500 outline-none transition-all" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} />
            </div>
          </div>

          {/* Section 2: Finances & Stock */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <DollarSign size={14} /> Pricing
              </div>
              <input required type="number" min="0" step="0.01" placeholder="Cost (Buying)" className="w-full px-5 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-emerald-500 outline-none transition-all" value={formData.costPrice} onChange={e => setFormData({...formData, costPrice: e.target.value})} />
              <input required type="number" min="0" step="0.01" placeholder="Selling Price" className="w-full px-5 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-500 outline-none transition-all" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <AlertCircle size={14} /> Stock Levels
              </div>
              <input required type="number" min="0" placeholder="Initial Quantity" className="w-full px-5 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-500 outline-none transition-all" value={formData.currentStock} onChange={e => setFormData({...formData, currentStock: e.target.value})} />
              <input required type="number" min="0" placeholder="Low Stock Alert Level" className="w-full px-5 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-red-500 outline-none transition-all" value={formData.minStock} onChange={e => setFormData({...formData, minStock: e.target.value})} />
            </div>
          </div>

          {/* Section 3: Relations */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <Truck size={14} /> Categorization
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex gap-2">
                <select required className="flex-1 px-5 py-4 bg-slate-50 rounded-2xl font-bold border-none outline-none appearance-none" value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})}>
                  <option value="">Category</option>
                  {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button type="button" onClick={() => setQuickAddType('category')} className="p-4 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all"><Plus size={20}/></button>
              </div>
              <div className="flex gap-2">
                <select required className="flex-1 px-5 py-4 bg-slate-50 rounded-2xl font-bold border-none outline-none appearance-none" value={formData.supplierId} onChange={e => setFormData({...formData, supplierId: e.target.value})}>
                  <option value="">Supplier</option>
                  {suppliers.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <button type="button" onClick={() => setQuickAddType('supplier')} className="p-4 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all"><Plus size={20}/></button>
              </div>
            </div>
          </div>

          <button disabled={loading} className="w-full py-5 bg-blue-600 text-white rounded-2rem font-black text-lg shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50">
            {loading ? <Loader2 className="animate-spin" /> : <Save />}
            Complete Item Registration
          </button>
        </form>
      </div>
    </div>
  );
}