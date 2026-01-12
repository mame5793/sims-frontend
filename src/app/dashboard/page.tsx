"use client";
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { dashboardService } from '@/services/dashboardService';
import { 
  Plus, ArrowUpRight, Package, TrendingUp, Loader2 
} from 'lucide-react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function ModernDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await dashboardService.getStats();
        setData(res);
      } catch (err) {
        console.error("Dashboard Load Error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-white">
      <Loader2 className="w-8 h-8 text-slate-200 animate-spin mb-4" />
      <p className="text-[10px] font-bold tracking-[0.3em] text-slate-400 uppercase">Securing Session</p>
    </div>
  );

  const isAdmin = ['ADMIN', 'MANAGER'].includes(user?.role || '');

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-50">
      
      <nav className="border-b border-slate-100 px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <span className="text-xs font-black uppercase tracking-widest text-blue-600">Dashboard</span>
          <div className="h-3 w-px bg-slate-200" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
            {isAdmin ? 'Management Mode' : 'Cashier Terminal'}
          </span>
        </div>
        
        
      </nav>

      <main className="max-w-7xl mx-auto p-6 md:p-12">
        
        <header className="mb-16">
          <h1 className="text-4xl font-light tracking-tight mb-2">
            Hello, <span className="font-semibold">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="text-slate-400 text-sm">
            {isAdmin 
              ? "Here is the global overview of your business performance." 
              : "Here is your sales performance for the current shift."}
          </p>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12 mb-20">
          <HeroStat 
            label={isAdmin ? "Total Revenue" : "My Revenue"} 
            value={data?.summary?.totalRevenue} 
            isCurrency 
          />
          <HeroStat 
            label={isAdmin ? "Total Orders" : "My Orders"} 
            value={data?.summary?.totalOrders} 
          />
          {isAdmin ? (
            <HeroStat label="Active Products" value={data?.summary?.activeProducts} />
          ) : (
            <HeroStat 
              label="Avg. Sale Value" 
              value={data?.summary?.totalRevenue / (data?.summary?.totalOrders || 1)} 
              isCurrency 
            />
          )}
        </section>

        <section className="mb-20">
          <div className="flex justify-between items-center mb-8 px-2">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              {isAdmin ? "Company Revenue Flow" : "Personal Sales Flow"}
            </h3>
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div className="h-80 w-full border border-slate-100 rounded-4xl p-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.chart}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#cbd5e1', fontSize: 10, fontWeight: 600}} 
                  dy={10} 
                />
                <Tooltip content={<CustomTooltip />} cursor={{stroke: '#f1f5f9'}} />
                <Area 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#0f172a" 
                  strokeWidth={2.5} 
                  fillOpacity={0.05} 
                  fill="#0f172a" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          
          <div className="space-y-8">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Recent Transactions</h3>
            <div className="divide-y divide-slate-50">
              {data?.recentSales?.map((sale: any) => (
                <div key={sale.id} className="py-4 flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all">
                      {sale.cashier?.name?.charAt(0) || 'S'}
                    </div>
                    <div>
                      <p className="text-sm font-bold">#{String(sale.id).slice(-5)}</p>
                      <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">
                        {sale.cashier?.name} • {new Date(sale.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold">${sale.grandTotal.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            {isAdmin ? (
              <>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Market Demand</h3>
                <div className="space-y-6">
                  {data?.topProducts?.map((item: any, i: number) => (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between text-xs font-bold uppercase tracking-tight">
                        <span>{item.name}</span>
                        <span className="text-slate-400">{item._sum.quantity} Units</span>
                      </div>
                      <div className="h-1 w-full bg-slate-50 rounded-full overflow-hidden">
                        <div className="h-full bg-slate-900" style={{ width: `${100 - (i * 15)}%` }} />
                      </div>
                    </div>
                  ))}
                  
                  {data?.summary?.lowStockCount > 0 && (
                    <div className="mt-10 p-5 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Package className="text-rose-500" size={18} />
                        <span className="text-xs font-bold text-rose-600 uppercase tracking-widest">
                          {data?.summary?.lowStockCount} Items Low
                        </span>
                      </div>
                      <ArrowUpRight size={16} className="text-rose-400" />
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="bg-slate-50 rounded-3xl p-8 flex flex-col items-center justify-center text-center">
                 <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6 text-blue-600">
                    <TrendingUp size={32} />
                 </div>
                 <h4 className="text-lg font-bold mb-2">Great Progress!</h4>
                 <p className="text-xs text-slate-500 leading-relaxed px-4">
                   You have processed <span className="text-slate-900 font-bold">{data?.summary?.totalOrders} orders</span> today. 
                 </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}


function HeroStat({ label, value, isCurrency }: any) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-3">{label}</span>
      <h2 className="text-4xl font-light text-slate-900 tracking-tighter">
        {isCurrency ? `$${Number(value || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}` : value || '0'}
      </h2>
    </div>
  );
}

function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl border-none">
        <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">{payload[0].payload.day}</p>
        <p className="text-sm font-black">${payload[0].value.toLocaleString()}</p>
      </div>
    );
  }
  return null;
}