// @/components/PurchaseModal.tsx
import React, { useState } from 'react';
import { X, Loader2, Truck } from 'lucide-react';
import { InventoryService } from '@/services/productService';

interface PurchaseModalProps {
  product: any;
  onClose: () => void;
  onSuccess: () => void;
}

export default function PurchaseModal({ product, onClose, onSuccess }: PurchaseModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    quantity: "",
    costPrice: product.costPrice || "", // Current cost
    sellingPrice: product.price || "",  // Current selling price
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await InventoryService.adjustStock({
        productId: product.id,
        change: parseInt(formData.quantity),
        reason: "PURCHASE",
        newCostPrice: parseFloat(formData.costPrice as string),
        newSellingPrice: parseFloat(formData.sellingPrice as string)
      });
      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.response?.data?.error || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-150 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
        <div className="bg-blue-600 p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Truck size={24} />
            <div>
              <h2 className="font-black text-lg leading-tight">STOCK PURCHASE</h2>
              <p className="text-xs opacity-80">{product.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="hover:rotate-90 transition-transform"><X /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 mb-2">
            <label className="text-[10px] font-black text-blue-600 uppercase">Incoming Quantity</label>
            <input 
              required
              type="number" 
              placeholder="How many items delivered?"
              className="w-full bg-transparent text-xl font-bold outline-none"
              value={formData.quantity}
              onChange={(e) => setFormData({...formData, quantity: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase">Unit Cost (Buy Price)</label>
              <input 
                required
                type="number" step="0.01"
                className="w-full bg-slate-100 p-3 rounded-xl font-bold outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.costPrice}
                onChange={(e) => setFormData({...formData, costPrice: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase">Unit Sale (Sell Price)</label>
              <input 
                required
                type="number" step="0.01"
                className="w-full bg-slate-100 p-3 rounded-xl font-bold outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.sellingPrice}
                onChange={(e) => setFormData({...formData, sellingPrice: e.target.value})}
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" /> : "Confirm Stock Entry"}
          </button>
        </form>
      </div>
    </div>
  );
}