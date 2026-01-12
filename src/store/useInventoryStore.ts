import { create } from 'zustand';
import { InventoryService, StockNotification } from '@/services/productService'; 
import { reportService } from '@/services/reportService'; // Import the report service
import { Product, Category, Supplier } from '@/types/index'; 
import api from '@/services/api';

// 1. DEFINE THE SHAPE OF YOUR STORE
interface InventoryState {
  products: Product[];
  categories: Category[];
  suppliers: Supplier[];
  stockHistory: any[];
  notifications: StockNotification[];
  
  // --- NEW: Analytics Data for Dashboard ---
  salesData: any | null; 
  lowStockAlerts: any[]; 
  // -----------------------------------------
  
  loading: boolean;
  
  fetchProducts: () => Promise<void>;
  fetchLookups: () => Promise<void>;
  fetchAlerts: () => Promise<void>; 
  fetchAnalytics: (period: string) => Promise<void>; // New: Action for the Report Dashboard
  updateStock: (productId: number, quantitySold: number) => void;
  fetchProductHistory: (productId: number) => Promise<void>; 
  performAdjustment: (data: any) => Promise<void>; 
  updateProduct: (updatedProduct: Product) => void;
  deleteProduct: (id: number) => void;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  products: [],
  categories: [],
  suppliers: [],
  stockHistory: [],
  notifications: [],
  salesData: null,
  lowStockAlerts: [],
  loading: false,

  // --- NEW: FETCH ANALYTICS (This feeds your dashboard) ---
  fetchAnalytics: async (period: string) => {
    set({ loading: true });
    try {
      const [salesRes, stockRes] = await Promise.all([
        reportService.getSalesSummary(period),
        reportService.getLowStock()
      ]);
      set({ 
        salesData: salesRes.data, 
        lowStockAlerts: stockRes.data, // This is for the dashboard UI
        loading: false 
      });
    } catch (error) {
      console.error("Analytics fetch failed", error);
      set({ loading: false });
    }
  },

  fetchProducts: async () => {
    set({ loading: true });
    try {
      const res = await InventoryService.getAllProducts(); 
      set({ products: res.data, loading: false });
    } catch (error) {
      set({ loading: false });
    }
  },

  fetchAlerts: async () => {
    try {
      const res = await InventoryService.getLowStockAlerts();
      set({ notifications: res.data });
    } catch (error) {
      console.error("Alerts fetch failed", error);
    }
  },

  fetchLookups: async () => {
    try {
      const [catRes, supRes] = await InventoryService.getInventoryMetadata();
      set({ categories: catRes.data, suppliers: supRes.data });
    } catch (error) {
      console.error("Lookups failed");
    }
  },

  fetchProductHistory: async (productId: number) => {
    try {
      const res = await api.get(`/stock/history/${productId}`);
      set({ stockHistory: res.data });
    } catch (error) {
      console.error("Failed to fetch history");
    }
  },

  performAdjustment: async (data) => {
    set({ loading: true });
    try {
      const res = await InventoryService.adjustStock(data);
      const updatedProduct = res.data.product;
      
      set((state) => ({
        products: state.products.map((p) => p.id === updatedProduct.id ? updatedProduct : p),
        loading: false
      }));

      get().fetchAlerts(); 
      get().fetchProductHistory(data.productId);
      // Optional: Refresh analytics if adjustment changes stock value
      // get().fetchAnalytics('daily'); 
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  updateStock: (productId, quantitySold) => {
    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId 
          ? { ...p, currentStock: p.currentStock - quantitySold } 
          : p
      ),
    }));
    get().fetchAlerts();
  },

  updateProduct: (updatedProduct) => {
    set((state) => ({
      products: state.products.map((p) =>
        String(p.id) === String(updatedProduct.id) ? updatedProduct : p
      ),
    }));
    get().fetchAlerts();
  },

  deleteProduct: (id) => {
    set((state) => ({
      products: state.products.filter((p) => Number(p.id) !== Number(id)),
    }));
    get().fetchAlerts();
  },
}));