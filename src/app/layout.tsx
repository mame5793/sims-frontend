import React, { ReactNode } from "react";
import { AuthProvider } from "@/context/AuthContext";
import LayoutGuard from "@/components/layout/LayoutGuard"; 
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>

          <LayoutGuard>{children}</LayoutGuard>
        </AuthProvider>
      </body>
    </html>
  );
}