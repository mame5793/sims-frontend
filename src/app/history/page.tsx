"use client";
import React, { useEffect, useState } from 'react';
import { InventoryService } from '@/services/productService';
import { 
  ArrowLeft, Search, User, Calendar, 
  ArrowUpCircle, ArrowDownCircle, Info, Hash 
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function ProductHistoryPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productId = searchParams.get('id');
  
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (productId) {
      loadHistory(Number(productId));
    }
  }, [productId]);

  const loadHistory = async (id: number) => {
    try {
      const response = await InventoryService.getProductHistory(id);
setHistory(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter(log => 
    log.createdBy.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.note?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-20 text-center text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Loading Ledger...</div>;

  return (
    <div className="min-h-screen bg-white p-6 md:p-12">

      <header className="max-w-6xl mx-auto mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors text-xs font-bold uppercase tracking-widest"
          >
            <ArrowLeft size={14} /> Back to Products
          </button>
          <h1 className="text-4xl font-light tracking-tight">Stock <span className="font-semibold">Audit Trail</span></h1>
          <p className="text-slate-400 text-sm">Reviewing history for Product ID: <span className="text-slate-900 font-mono">#{productId}</span></p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
          <input 
            type="text" 
            placeholder="Filter by actor or reason..."
            className="pl-10 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-xs w-full md:w-80 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date & Time</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Authorized By</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Reason / Note</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Adjustment</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Stock Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredHistory.map((log) => {
                const pastValue = log.stockAfter - log.change;
                const isPositive = log.change > 0;

                return (
                  <tr key={log.id} className="hover:bg-slate-50/20 transition-colors group">

                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <Calendar size={14} className="text-slate-300" />
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            {new Date(log.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium tracking-tighter">
                            {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-bold">
                          {log.createdBy.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{log.createdBy.name}</p>
                          <p className="text-[9px] text-blue-500 font-black uppercase tracking-widest">{log.createdBy.role}</p>
                        </div>
                      </div>
                    </td>


                    <td className="px-8 py-6">
                      <div className="max-w-200px">
                        <p className="text-xs font-bold text-slate-700 uppercase tracking-tighter mb-1">{log.note || 'Manual Update'}</p>
                        <p className="text-[11px] text-slate-400 italic line-clamp-1 group-hover:line-clamp-none transition-all">
                          "{log.reason || 'No additional details provided'}"
                        </p>
                      </div>
                    </td>


                    <td className="px-8 py-6">
                      <div className="flex flex-col items-center">
                        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full ${isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                          {isPositive ? <ArrowUpCircle size={12} /> : <ArrowDownCircle size={12} />}
                          <span className="text-xs font-black">{isPositive ? `+${log.change}` : log.change}</span>
                        </div>
                      </div>
                    </td>


                    <td className="px-8 py-6 text-right">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-slate-900">{log.stockAfter} units</span>
                        <span className="text-[10px] text-slate-400 font-bold">
                          {pastValue} <span className="mx-1">→</span> {log.stockAfter}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {filteredHistory.length === 0 && (
            <div className="py-20 text-center">
              <Info className="mx-auto text-slate-200 mb-4" size={40} />
              <p className="text-sm text-slate-400 font-medium">No movement records found for this product.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}