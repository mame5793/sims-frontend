import api from './api';
import { Product, Category, Supplier } from '@/types/index';


interface UpdateResponse {
  message: string;
  product: Product;
}
export interface StockNotification {
  id: number;
  title: string;
  message: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  createdAt: string;
}
export const InventoryService = {
getLowStockAlerts: () => api.get<StockNotification[]>('/notifications/alerts'),
  adjustStock: (data: { 
    productId: number; 
    change: number; 
    reason: string;
    note?: string;
    newCostPrice?: number;
    newSellingPrice?: number;
  }) => api.post("/stock/adjust", data),
  // Products

  getProductHistory: (productId: number) => 
    api.get<any[]>(`/products/${productId}/history`),
  getAllProducts: () => api.get<Product[]>('/products'),
  
  createProduct: (data: any) => api.post<Product>('/products', data),

  updateProduct: (id: number, data: any) => 
    api.put<UpdateResponse>(`/products/${id}`, data),



  // ADDED: Professional Delete/Deactivate Method
  deleteProduct: (id: number) => api.delete(`/products/${id}`),
  // Lookups (Categories & Suppliers)
  getAllCategories: () => api.get<Category[]>('/categories'),
  getAllSuppliers: () => api.get<Supplier[]>('/suppliers'),
  
  getInventoryMetadata: () => Promise.all([
    api.get<Category[]>('/categories'),
    api.get<Supplier[]>('/suppliers')
  ])
};