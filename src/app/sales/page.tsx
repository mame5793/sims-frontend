"use client";

import React, { useState, useMemo, useRef } from "react";
import { useInventoryStore } from "@/store/useInventoryStore";
import { useSalesStore } from "@/store/useSalesStore";
import { SalesService } from "@/services/salesService";
import { useReactToPrint } from 'react-to-print';
import { Receipt } from '@/components/Receipt';
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Download } from "lucide-react";
import {
  Search, ShoppingCart, Trash2, Plus, Minus,Truck,
  Package, Tag, Loader2, X, ChevronUp, Printer
} from "lucide-react";
import PurchaseModal from "@/components/PurchaseModal";
import { useAuth } from '@/context/AuthContext';
export default function SalesPage() {
  const { user } = useAuth();
  const { products, fetchProducts } = useInventoryStore();
  const [selectedForPurchase, setSelectedForPurchase] = useState<any>(null);
  const { cart, addToCart, removeFromCart, updateQuantity, clearCart } = useSalesStore();
React.useEffect(() => {
  if (products.length === 0) {
    fetchProducts();
  }
}, [products.length, fetchProducts]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showMobileSummary, setShowMobileSummary] = useState(false);
  
  // Receipt States
  const [receiptData, setReceiptData] = useState<any>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const componentRef = useRef<HTMLDivElement>(null);

  const [taxPercentStr, setTaxPercentStr] = useState("0");
  const [discountValueStr, setDiscountValueStr] = useState("0");

  const taxPercent = Number(taxPercentStr) || 0;
  const discountValue = Number(discountValueStr) || 0;

  // Print Logic
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
  });

  const subtotal = useMemo(() => cart.reduce((s, i) => s + i.price * i.quantity, 0), [cart]);
  const taxAmount = subtotal * (taxPercent / 100);
  const grandTotal = subtotal - discountValue + taxAmount;
  const totalItems = cart.reduce((a, b) => a + b.quantity, 0);
  const hasItems = cart.length > 0;

  const filteredProducts = products.filter(
    (p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddToCart = (product: any) => {
    const existing = cart.find((i) => i.id === product.id);
    const qty = existing ? existing.quantity : 0;
    if (qty >= product.currentStock) {
      alert(`Only ${product.currentStock} items available`);
      return;
    }
    addToCart(product);
  };

  const handleUpdateQty = (id: number, qty: number, max: number) => {
    if (qty < 1) return;
    if (qty > max) { alert(`Stock limit: ${max}`); return; }
    updateQuantity(id, qty);
  };
const handleDownloadPDF = async () => {
  const element = document.getElementById("receipt-content");
  if (!element) return;

  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: "#ffffff",
      ignoreElements: (element) => {
        return element.classList.contains('no-print');
      },
      logging: false,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: [80, 160], 
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Receipt-${receiptData.receiptNumber}.pdf`);
  } catch (error) {
    console.error("PDF generation failed", error);
    handlePrint();
  }
};
  const handleCheckout = async () => {
    if (!hasItems) return;
    setIsProcessing(true);
    try {
      const response = await SalesService.createSale({
        items: cart.map((i) => ({ productId: i.id, quantity: i.quantity })),
        discountValue,
        discountType: "FIXED",
        taxValue: taxPercent,
        taxType: "PERCENTAGE",
      });

      // API CALL TO GET RECEIPT DATA
      const receiptRes = await SalesService.getSaleById(response.data.sale.id);
      setReceiptData(receiptRes.data);
      setShowReceiptModal(true);

      await fetchProducts();
      clearCart();
      setTaxPercentStr("0");
      setDiscountValueStr("0");
      setShowMobileSummary(false);
    } catch (e: any) {
      alert(e?.response?.data?.error || "Checkout failed");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden">
      {/* ================= PRODUCTS ================= */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b px-6 flex items-center gap-4">
          <h1 className="hidden sm:block font-black text-xs tracking-widest uppercase">
            Terminal v1
          </h1>

          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search product..."
              className="w-full pl-10 pr-4 py-2 bg-slate-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-3">
   {filteredProducts.map((p) => {
          const isOutOfStock = p.currentStock <= 0;
          const isLowStock = p.currentStock > 0 && p.currentStock <= 5;
          const canRestock = user?.role === 'ADMIN' || user?.role === 'MANAGER';

          return (
            <div
              key={p.id}
              onClick={() => !isOutOfStock && handleAddToCart(p)}
              className={`relative bg-white p-3 rounded-2xl border transition group ${
                isOutOfStock 
                  ? "opacity-70 grayscale-50 cursor-not-allowed" 
                  : "hover:border-blue-600 hover:shadow-lg cursor-pointer"
              }`}
            >
              {/* ADMIN/MANAGER Purchase Shortcut */}
              {isOutOfStock && canRestock && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedForPurchase(p);
                  }}
                  className="absolute inset-0 z-30 bg-white/90 flex flex-col items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl border-2 border-blue-500 shadow-xl"
                >
                  <div className="bg-blue-600 text-white p-2 rounded-full shadow-md">
                    <Truck size={20} />
                  </div>
                  <span className="text-[10px] font-black uppercase text-blue-700 tracking-tighter">
                    Purchase Stock
                  </span>
                </button>
              )}

              <div className="aspect-square bg-slate-50 rounded-xl flex items-center justify-center mb-3 relative overflow-hidden">
                <Package size={32} className={isOutOfStock ? "text-slate-300" : "text-slate-400"} />
              </div>

              <p className="text-[11px] font-bold text-slate-700 line-clamp-2 min-h-8">
                {p.name}
              </p>

              <div className="flex justify-between items-center mt-3">
                <span className="text-sm font-black text-slate-900">
                  ${p.price.toFixed(2)}
                </span>
                
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                  isOutOfStock 
                    ? "bg-red-50 text-red-600 border border-red-100" 
                    : isLowStock 
                      ? "bg-orange-100 text-orange-600 animate-pulse border border-orange-200" 
                      : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                }`}>
                  {isOutOfStock ? "0 left" : `${p.currentStock} left`}
                </span>
              </div>
            </div>
          );
        })}
          </div>
        </main>
      </div>

       {/* ================= RECEIPT (DESKTOP ONLY) ================= */}
      {hasItems && (
        <aside className="hidden lg:flex w-380px bg-white border-l flex-col animate-in slide-in-from-right duration-300">
          <div className="p-4 border-b flex justify-between bg-slate-50">
            <span className="text-xs font-black uppercase">
              Receipt Detail
            </span>
            <button
              onClick={clearCart}
              className="text-xs font-bold text-red-500"
            >
              CLEAR
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {cart.map((i) => (
              <div
                key={i.id}
                className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl"
              >
                <div className="flex-1">
                  <p className="text-xs font-bold truncate">
                    {i.name}
                  </p>
                  <p className="text-[10px] font-black text-blue-600">
                    ${i.price}
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-white rounded p-1">
                  <button
                    onClick={() =>
                      handleUpdateQty(
                        i.id,
                        i.quantity - 1,
                        i.currentStock
                      )
                    }
                  >
                    <Minus size={14} />
                  </button>
                  <span className="text-xs font-black">
                    {i.quantity}
                  </span>
                  <button
                    onClick={() =>
                      handleUpdateQty(
                        i.id,
                        i.quantity + 1,
                        i.currentStock
                      )
                    }
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button
                  onClick={() => removeFromCart(i.id)}
                  className="text-red-500"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="p-6 bg-slate-900 text-white space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white/10 p-2 rounded">
                <label className="text-[9px] uppercase flex gap-1">
                 Tax %
                </label>
               <input
  type="number"
  value={taxPercentStr}
  onChange={(e) => setTaxPercentStr(e.target.value)}
  className="w-full bg-slate-100 p-2 rounded outline-none text-black"
/>

              </div>

              <div className="bg-white/10 p-2 rounded">
                <label className="text-[9px] uppercase flex gap-1">
                  <Tag size={10} /> Discount
                </label>
                <input
  type="number"
  value={discountValueStr}
  onChange={(e) => setDiscountValueStr(e.target.value)}
  className="w-full bg-slate-100 p-2 rounded outline-none text-black"
/>
              </div>
            </div>

            <div className="flex justify-between">
              <div>
                <p className="text-[9px] uppercase">Net Payable</p>
                <p className="text-3xl font-black">
                  ${grandTotal.toFixed(2)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[9px] uppercase">Items</p>
                <p className="text-xl font-black text-blue-400">
                  {totalItems}
                </p>
              </div>
            </div>

            <button
              disabled={isProcessing}
              onClick={handleCheckout}
              className="w-full bg-blue-600 py-3 rounded-xl font-black uppercase cursor-pointer"
            >
              {isProcessing ? (
                <Loader2 className="animate-spin mx-auto" />
              ) : (
                "Complete Checkout"
              )}
            </button>
          </div>
        </aside>
      )}

{/* ================= MOBILE SUMMARY ================= */}
{hasItems && (
  <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50">
    {/* Bottom bar */}
    <div
      onClick={() => setShowMobileSummary(true)}
      className="bg-slate-900 text-white p-4 flex justify-between rounded-t-3xl cursor-pointer"
    >
      <div className="flex items-center gap-3">
        <ShoppingCart size={18} />
        <p className="font-black">${grandTotal.toFixed(2)}</p>
      </div>
      <ChevronUp />
    </div>

    {/* Expanded receipt */}
    {showMobileSummary && (
      <div
        className="bg-white h-[65vh] p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => {
            setShowMobileSummary(false); // hide summary
            clearCart(); // remove all selected items
          }}
          className="absolute top-4 right-4"
        >
          <X className="hover:text-red-600 cursor-pointer" />
        </button>

        <h2 className="font-black mb-4 uppercase text-sm">
          Order Details
        </h2>

        {/* CART ITEMS */}
        <div className="space-y-4 mb-6">
          {cart.map((i) => (
            <div
              key={i.id}
              className="flex justify-between items-center"
            >
              <p className="text-xs font-bold truncate">
                {i.name}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    handleUpdateQty(i.id, i.quantity - 1, i.currentStock)
                  }
                  className="p-1 bg-slate-100 rounded"
                >
                  <Minus size={14} />
                </button>

                <span className="text-xs font-black w-4 text-center">
                  {i.quantity}
                </span>

                <button
                  onClick={() =>
                    handleUpdateQty(i.id, i.quantity + 1, i.currentStock)
                  }
                  className="p-1 bg-slate-100 rounded"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* TAX & DISCOUNT */}
        <div className="space-y-3 mb-6">
          <div>
            <label className="flex items-center gap-1 text-xs font-bold">
               Tax %
            </label>
            <input
  type="number"
  value={taxPercentStr}
  onChange={(e) => setTaxPercentStr(e.target.value)}
  className="w-full bg-slate-100 p-2 rounded outline-none text-amber-800"
/>
          </div>

          <div>
            <label className="flex items-center gap-1 text-xs font-bold">
              <Tag size={12} /> Discount
            </label>
            <input
  type="number"
  value={discountValueStr}
  onChange={(e) => setDiscountValueStr(e.target.value)}
  className="w-full bg-slate-100 p-2 rounded outline-none text-amber-800"
/>
          </div>
        </div>

        <button
          onClick={handleCheckout}
          disabled={isProcessing}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-black"
        >
          {isProcessing ? (
            <Loader2 className="animate-spin mx-auto" />
          ) : (
            "Complete Sale"
          )}
        </button>
      </div>
    )}
  </div>
)}


{showReceiptModal && (
  <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300">
      
      {/* Header */}
      <div className="bg-emerald-600 text-white p-5 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="bg-white/20 p-1 rounded-full">
            <Package size={16} className="text-white" />
          </div>
          <span className="font-black text-xs uppercase tracking-widest">Sale Successful</span>
        </div>
        <button 
          onClick={() => setShowReceiptModal(false)}
          className="hover:bg-white/10 p-1 rounded-full transition-colors"
        >
          <X size={20}/>
        </button>
      </div>

      {/* Receipt Preview Area */}
      <div className="p-4 bg-slate-100 flex justify-center max-h-[50vh] overflow-y-auto">
        <div className="shadow-lg">
          <Receipt ref={componentRef} saleData={receiptData} />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-6 bg-white border-t space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {/* Option 1: Print (Thermal/System) */}
          <button 
            onClick={() => handlePrint()} 
            className="flex items-center justify-center gap-2 bg-slate-900 text-white py-3.5 rounded-2xl font-bold active:scale-95 transition-all hover:bg-black"
          >
            <Printer size={18} />
            <span className="text-sm">Print</span>
          </button>

          {/* Option 2: Download PDF File */}
          <button 
            onClick={handleDownloadPDF} 
            className="flex items-center justify-center gap-2 bg-blue-600 text-white py-3.5 rounded-2xl font-bold active:scale-95 transition-all hover:bg-blue-700 shadow-md shadow-blue-200"
          >
            <Download size={18} />
            <span className="text-sm">Save PDF</span>
          </button>
        </div>

        {/* Secondary Close Button */}
        <button 
          onClick={() => setShowReceiptModal(false)} 
          className="w-full bg-slate-50 text-slate-500 py-3 rounded-2xl font-bold border border-slate-200 hover:bg-slate-100 transition-colors text-sm"
        >
          Done & New Sale
        </button>
      </div>
      
    </div>
  </div>
)}
{selectedForPurchase && (
        <PurchaseModal 
          product={selectedForPurchase}
          onClose={() => setSelectedForPurchase(null)}
          onSuccess={() => fetchProducts()}
        />
      )}


    </div>
  );
}
