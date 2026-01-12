"use client";
import React, { useEffect, useState } from 'react';
import { reportService } from '@/services/reportService';
import { 
  TrendingUp, AlertTriangle, Download, 
  DollarSign, ShoppingCart, ArrowUpRight,
  Package, Calendar, ChevronRight, PieChart, ShieldCheck
} from 'lucide-react';
import { useAuth } from "@/context/AuthContext"; 
import { useRouter } from "next/navigation";
const AnalyticsDashboard = () => {
  const [salesData, setSalesData] = useState<any>(null);
  const [lowStock, setLowStock] = useState([]);
  const [period, setPeriod] = useState('daily');
  const [loading, setLoading] = useState(true);

const { user } = useAuth(); 
  const router = useRouter();

  
  useEffect(() => {

    if (user && user.role !== 'ADMIN' && user.role !== 'MANAGER') {
      router.push('/');
      return;
    }
    fetchData();
  }, [user]);
  const fetchData = async () => {
    setLoading(true);
    try {
      const [salesRes, stockRes] = await Promise.all([
        reportService.getSalesSummary(period),
        reportService.getLowStock()
      ]);
      setSalesData(salesRes.data);
      setLowStock(stockRes.data);
    } catch (err) {
      console.error("Failed to load reports", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-sm font-bold text-slate-500 uppercase tracking-widest animate-pulse">Syncing Business Intelligence...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-10 bg-[#F9FAFB] min-h-screen antialiased text-slate-900">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Real-time Insights</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900">Performance Analytics</h1>
            <p className="text-sm font-medium text-slate-500 mt-1">Review revenue trends and inventory health across your store.</p>
          </div>
          
          <div className="flex items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 lg:flex-none">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
              <select 
                value={period} 
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full lg:w-40 pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold appearance-none outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all cursor-pointer"
              >
                <option value="daily">Today's Performance</option>
                <option value="weekly">This Week</option>
                <option value="monthly">Monthly Overview</option>
              </select>
            </div>
            <button 
  onClick={() => reportService.exportCSV()} 
  className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xl active:scale-95"
>
  <Download size={14} /> 
  <span className="hidden sm:inline">Export Report</span>
</button>
          </div>
        </div>


        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard 
            title="Total Revenue" 
            value={`$${salesData?.currentTotal?.toLocaleString() || 0}`} 

            change={salesData?.percentageChange ? `${salesData.percentageChange}%` : '0%'}
            isUp={parseFloat(salesData?.percentageChange) >= 0}
            icon={<DollarSign size={20} />}
            color="indigo"
          />
          <StatCard 
            title="Transactions" 
            value={salesData?.totalTransactions || 0} 
            change={salesData?.transactionChange ? `${salesData.transactionChange}%` : '0%'}
            isUp={parseFloat(salesData?.transactionChange) >= 0}
            icon={<ShoppingCart size={20} />}
            color="blue"
          />
          <StatCard 
            title="Stock Alerts" 
            value={lowStock.length} 
            status={lowStock.length > 5 ? "Critical" : "Stable"}
            icon={<AlertTriangle size={20} />}
            color="rose"
          />
          <StatCard 
            title="Avg Ticket" 
            value={`$${((salesData?.currentTotal || 0) / (salesData?.totalTransactions || 1)).toFixed(2)}`} 
            icon={<PieChart size={20} />}
            color="amber"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 bg-white rounded-2rem border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <TrendingUp size={18} className="text-emerald-500" /> Top Sales Drivers
                </h3>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">Highest performing units this period</p>
              </div>
            </div>
            
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                    <th className="px-6 py-4">Product Details</th>
                    <th className="px-6 py-4 text-center">Volume</th>
                    <th className="px-6 py-4 text-right">Trend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {salesData?.topProducts?.map((item: any, idx: number) => (
                    <tr key={idx} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <span className="text-xs font-black text-slate-300">0{idx + 1}</span>
                          <div>
                            <p className="text-sm font-bold text-slate-800 uppercase">{item.name}</p>
                            <p className="text-[10px] text-slate-400 font-medium">SKU: {item.sku || 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="px-3 py-1 bg-slate-100 text-slate-900 text-xs font-black rounded-lg">
                          {item._sum.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1.5 ml-auto overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${100 - (idx * 15)}%` }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2rem border border-slate-200 shadow-sm p-6 flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Package size={18} className="text-rose-500" /> Stock Risks
              </h3>
              <span className="text-[10px] font-black bg-rose-50 text-rose-600 px-2.5 py-1 rounded-full uppercase">
                {lowStock.length} Items
              </span>
            </div>
            
            <div className="space-y-3 flex-1 overflow-y-auto max-h-400px">
              {lowStock.length > 0 ? lowStock.map((product: any) => (
                <div key={product.id} className="p-4 bg-white border border-slate-100 rounded-2xl flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-800 text-[11px] uppercase truncate w-28">{product.name}</p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter mt-0.5">Alert Level reached</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-rose-600">{product.currentStock}</span>
                    <p className="text-[8px] font-bold text-slate-400 uppercase">Left</p>
                  </div>
                </div>
              )) : (
                <div className="h-full flex flex-col items-center justify-center py-12">
                  <ShieldCheck size={40} className="text-emerald-200 mb-2" />
                  <p className="text-xs font-bold text-slate-400">Inventory Safe</p>
                </div>
              )}
            </div>
            
            <button className="w-full mt-6 py-3 bg-slate-50 hover:bg-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest rounded-xl transition-all">
              Go to Stock
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color, change, status, isUp }: any) => {
  const colors: any = {
    indigo: "text-indigo-600 bg-indigo-50 ring-indigo-100",
    blue: "text-blue-600 bg-blue-50 ring-blue-100",
    rose: "text-rose-600 bg-rose-50 ring-rose-100",
    amber: "text-amber-600 bg-amber-50 ring-amber-100",
  };

  return (
    <div className="bg-white p-6 rounded-2rem shadow-sm border border-slate-200 relative overflow-hidden group">
      <div className={`p-3 rounded-2xl w-fit mb-4 ring-4 ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
        <div className="flex items-baseline gap-2 mt-1">
          <p className="text-2xl font-black text-slate-900 tracking-tight">{value}</p>
          {change && (
            <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
              isUp ? "text-emerald-600 bg-emerald-50" : "text-rose-600 bg-rose-50"
            }`}>
              {isUp ? `+${change}` : change}
            </span>
          )}
          {status && <span className="text-[10px] font-bold text-rose-500 animate-pulse">{status}</span>}
        </div>
      </div>
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
        {React.cloneElement(icon, { size: 64 })}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;