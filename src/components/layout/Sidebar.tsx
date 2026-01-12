"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  BarChart3, 
  ClipboardList, 
  X,
  ShieldCheck
} from "lucide-react";

interface SidebarProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  setIsMobileOpen: (val: boolean) => void;
}

export default function Sidebar({ isCollapsed, isMobileOpen, setIsMobileOpen }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const menuItems = [
    { name: "Home", path: "/dashboard", icon: LayoutDashboard, roles: ["ADMIN", "MANAGER", "STAFF"] },
    { name: "Inventory", path: "/inventory", icon: Package, roles: ["ADMIN", "MANAGER", "STAFF"] },
    { name: "Stock", path: "/stock-management", icon: ClipboardList, roles: ["ADMIN", "MANAGER"] },
    { name: "POS / Sales", path: "/sales", icon: ShoppingCart, roles: ["ADMIN", "MANAGER", "STAFF"] },
    { name: "Reports", path: "/reports", icon: BarChart3, roles: ["ADMIN", "MANAGER"] },
    { name: "Staff", path: "/StaffManagement", icon: Users, roles: ["ADMIN"] },
  ];

  return (
    <>
      {/* 1. MOBILE OVERLAY BACKGROUND */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 z-[110] lg:hidden backdrop-blur-sm transition-opacity duration-300"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* 2. SIDEBAR CONTAINER */}
      <aside className={`
        fixed inset-y-0 left-0 z-[120] bg-white border-r border-slate-200 transition-all duration-300 flex flex-col shadow-2xl lg:shadow-none
        lg:relative lg:translate-x-0 
        ${isMobileOpen ? "translate-x-0 w-72" : "-translate-x-full lg:translate-x-0"}
        ${isCollapsed ? "lg:w-20" : "lg:w-64"}
      `}>

        {/* MOBILE HEADER - Only shows on phones */}
        <div className="flex items-center justify-between p-4 lg:hidden border-b border-slate-50">
          <div className="flex items-center gap-2">
             <div className="bg-blue-600 p-1.5 rounded-lg">
                <ShieldCheck size={18} className="text-white" />
             </div>
             <span className="font-black text-slate-800 uppercase tracking-tighter">Menu</span>
          </div>
          <button 
            onClick={() => setIsMobileOpen(false)} 
            className="p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* 3. NAVIGATION LINKS */}
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            // Role checking logic
            if (!user || !item.roles.includes(user.role as any)) return null;
            
            const isActive = pathname === item.path;

            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setIsMobileOpen(false)} // Auto-close drawer on mobile
                className={`
                  flex items-center gap-4 py-3 rounded-xl transition-all group relative
                  ${isActive 
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }
                  ${isCollapsed ? "lg:justify-center lg:px-0" : "px-4"}
                `}
              >
                {/* ICON */}
                <item.icon 
                  size={isActive ? 22 : 20} 
                  className={`shrink-0 ${isActive ? "text-white" : "group-hover:text-blue-600 transition-colors"}`} 
                />

                {/* TEXT LABEL */}
                <span className={`
                  font-bold text-sm tracking-tight whitespace-nowrap
                  ${isCollapsed ? "lg:hidden" : "block"}
                  ${isMobileOpen ? "block" : ""}
                `}>
                  {item.name}
                </span>

                {/* TOOLTIP - Only shows on desktop when collapsed */}
                {isCollapsed && (
                  <div className="absolute left-full ml-4 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 hidden lg:block">
                    {item.name}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* 4. FOOTER INFO */}
        {!isCollapsed && (
          <div className="p-4 border-t border-slate-50 bg-slate-50/50">
            <div className="flex items-center gap-3 px-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                System Online
              </span>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}