"use client";
import { useAuth } from "@/context/AuthContext";
import MainLayout from "./MainLayout";
import { usePathname } from "next/navigation";

export default function LayoutGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();



  if (pathname === "/") return <>{children}</>;


  if (pathname === "/login") return <>{children}</>;


  if (loading) return null;


  if (!user) return null;


  return <MainLayout>{children}</MainLayout>;
}