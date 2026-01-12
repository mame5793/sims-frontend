"use client";

import { ReactNode, useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { usePathname, useRouter } from "next/navigation";
import { useInventoryStore } from "@/store/useInventoryStore";
import Sidebar from "./Sidebar";
import { StockNotification } from "@/services/productService";
import { 
  Loader2, Menu, Bell, AlertTriangle, ShieldCheck,
  LogOut, Settings, ChevronDown, Package, X
} from "lucide-react";

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const { user, logout, loading } = useAuth();
  const { notifications, fetchAlerts } = useInventoryStore();
  const router = useRouter();
  const pathname = usePathname();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    if (user) fetchAlerts();
  }, [user, fetchAlerts]);

  // Close mobile menu when page changes
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  if (loading) return (
    <div className="h-screen w-screen flex items-center justify-center bg-white">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  if (pathname === "/login") return <>{children}</>;

  return (
    <div className="h-screen flex flex-col bg-[#F8FAFC] overflow-hidden">
      
      {/* HEADER */}
      <header className="h-16 w-full flex items-center justify-between px-4 bg-white border-b border-slate-200 z-[100] shrink-0 relative">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => {
              if (window.innerWidth < 1024) setIsMobileOpen(true);
              else setIsCollapsed(!isCollapsed);
            }}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-all"
          >
            <Menu size={24} />
          </button>
          <div className="flex items-center gap-2">
             <div className="bg-blue-600 p-1.5 rounded-lg">
                <Package size={20} className="text-white" />
             </div>
             <h1 className="font-black text-lg tracking-tighter text-slate-800 uppercase hidden xs:block">
                SIMS <span className="text-blue-600">PRO</span>
             </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* NOTIFICATION BELL */}
          <div className="relative">
            <button 
              onClick={() => { setShowNotifications(!showNotifications); setShowUserMenu(false); }}
              className="p-2.5 rounded-full relative text-slate-500 hover:bg-slate-100"
            >
              <Bell size={22} />
              {notifications.length > 0 && (
                <span className="absolute top-2 right-2 h-4 w-4 bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
                  {notifications.length}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="fixed sm:absolute top-16 sm:top-auto right-4 sm:right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-[110] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">Alerts</h3>
                  <button onClick={() => setShowNotifications(false)} className="lg:hidden"><X size={18}/></button>
                </div>
                <div className="max-h-[60vh] overflow-y-auto">
                  {notifications.map((item: any) => (
                    <div key={item.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer" onClick={() => { router.push('/inventory'); setShowNotifications(false); }}>
                      <p className="text-[11px] font-black uppercase text-slate-900">{item.title || item.name}</p>
                      <p className="text-[10px] text-slate-500">{item.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* USER MENU */}
          <div className="relative">
            <button 
              onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifications(false); }}
              className="flex items-center gap-2 p-1 hover:bg-slate-100 rounded-full"
            >
              <div className="w-8 h-8 bg-slate-900 rounded-full flex items-center justify-center text-white text-[10px] font-black uppercase">
                {user?.name?.charAt(0)}
              </div>
              <ChevronDown size={14} className="text-slate-400" />
            </button>
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 z-[110] p-2">
                <button onClick={() => { logout(); setShowUserMenu(false); }} className="w-full flex items-center gap-3 px-3 py-2 text-sm font-bold text-rose-500 hover:bg-rose-50 rounded-lg">
                  <LogOut size={16} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* BODY */}
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar 
          isCollapsed={isCollapsed} 
          isMobileOpen={isMobileOpen} 
          setIsMobileOpen={setIsMobileOpen} 
        />

        <main className="flex-1 overflow-y-auto bg-[#F8FAFC]">
          <div className="p-4 md:p-8 max-w-[1600px] mx-auto min-h-full">
            {children}
          </div>
        </main>

        {/* MOBILE OVERLAY - Only blocks screen when sidebar is actually open */}
        {isMobileOpen && (
          <div 
            className="fixed inset-0 z-[80] bg-slate-900/40 backdrop-blur-sm lg:hidden" 
            onClick={() => setIsMobileOpen(false)} 
          />
        )}
      </div>
    </div>
  );
}