"use client";
import React, { useState } from 'react';
import { useInventoryStore } from '@/store/useInventoryStore';
import { DollarSign, Tag, Hash, History, PackageCheck, AlertCircle, FileText } from 'lucide-react';

interface Props {
  product: any;
}

const StockDetailsPanel = ({ product }: Props) => {
  const { performAdjustment, stockHistory } = useInventoryStore();
  const [amount, setAmount] = useState<number>(0);
  const [note, setNote] = useState('');
  const [costPrice, setCostPrice] = useState<string>(product.costPrice?.toString() || '');
  const [sellingPrice, setSellingPrice] = useState<string>(product.price?.toString() || '');
  const [activeTab, setActiveTab] = useState<'RESTOCK' | 'DAMAGE' | 'RETURN'>('RESTOCK');

  const handleAction = async () => {
    if (amount <= 0) return alert("Enter a valid quantity");
    const changeValue = activeTab === 'DAMAGE' ? -Math.abs(amount) : Math.abs(amount);

    try {
      await performAdjustment({
        productId: Number(product.id),
        change: Number(changeValue),
        reason: activeTab,
        note: note || "",
        newCostPrice: activeTab === 'RESTOCK' ? parseFloat(costPrice) : undefined,
        newSellingPrice: activeTab === 'RESTOCK' ? parseFloat(sellingPrice) : undefined,
      });
      setAmount(0);
      setNote('');
    } catch (err: any) {
      alert(err.message || "Action failed");
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6">
      {/* ACTION CARD */}
      <div className="bg-white rounded-2rem shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{product.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="px-2 py-0.5 bg-slate-100 text-[10px] font-black text-slate-500 rounded uppercase tracking-widest">SKU: {product.sku}</span>
                <span className={`text-xs font-bold ${product.currentStock <= product.minStock ? 'text-rose-500' : 'text-slate-400'}`}>
                  Inventory: {product.currentStock} units
                </span>
              </div>
            </div>
            
            {/* TABS */}
            <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100 w-full md:w-auto">
              {(['RESTOCK', 'DAMAGE', 'RETURN'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-[10px] font-black rounded-lg transition-all tracking-widest ${
                    activeTab === tab 
                    ? 'bg-white shadow-sm text-indigo-600' 
                    : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                <Hash size={12}/> Adjustment Quantity
              </label>
              <input 
                type="number" 
                value={amount || ''} 
                onChange={(e) => setAmount(Number(e.target.value))}
                placeholder="0"
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all font-bold text-lg"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                <FileText size={12}/> Reference Note
              </label>
              <input 
                type="text" 
                value={note} 
                onChange={(e) => setNote(e.target.value)}
                placeholder="Batch number, reason, or PO..."
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all font-bold text-sm"
              />
            </div>
          </div>

          {activeTab === 'RESTOCK' && (
            <div className="mt-6 p-6 bg-indigo-50/30 rounded-3xl border border-indigo-100/50 grid grid-cols-1 md:grid-cols-2 gap-6 animate-in zoom-in-95">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                  <Tag size={12}/> Cost Price (Supply)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-300 font-bold">$</span>
                  <input type="number" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} className="w-full pl-8 pr-5 py-3 bg-white border border-indigo-100 rounded-xl outline-none focus:ring-2 ring-indigo-500 font-bold" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                  <DollarSign size={12}/> Selling Price (Retail)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-300 font-bold">$</span>
                  <input type="number" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} className="w-full pl-8 pr-5 py-3 bg-white border border-indigo-100 rounded-xl outline-none focus:ring-2 ring-indigo-500 font-bold" />
                </div>
              </div>
            </div>
          )}

          <button 
            onClick={handleAction}
            className={`w-full mt-8 py-4 rounded-2xl font-black text-xs tracking-[0.2em] text-white transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2 ${
              activeTab === 'DAMAGE' 
                ? 'bg-rose-500 shadow-rose-100 hover:bg-rose-600' 
                : 'bg-indigo-600 shadow-indigo-100 hover:bg-indigo-700'
            }`}
          >
            <PackageCheck size={18}/>
            CONFIRM {activeTab} LOG
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2rem border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
            <History size={16} className="text-indigo-500"/> Movement Logs
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <tbody className="divide-y divide-slate-50">
              {stockHistory.map((log: any) => (
                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">{new Date(log.createdAt).toLocaleDateString()}</p>
                    <p className="text-xs font-medium text-slate-500">{new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </td>
                  <td className="px-8 py-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter ${
                      log.note === 'RESTOCK' ? 'bg-emerald-100 text-emerald-700' :
                      log.note === 'DAMAGE' ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {log.note}
                    </span>
                  </td>
                  <td className={`px-8 py-4 font-black text-sm text-center ${log.change > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {log.change > 0 ? `+${log.change}` : log.change}
                  </td>
                  <td className="px-8 py-4">
                    <p className="text-xs font-bold text-slate-700">{log.createdBy?.name || "System"}</p>
                    <p className="text-[10px] text-slate-400 italic truncate max-w-150px">{log.reason || "No comment"}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StockDetailsPanel;