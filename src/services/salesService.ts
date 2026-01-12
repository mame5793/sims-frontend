import api from "./api"; // Your axios instance
import { Product } from "@/types";

// Define the shape of the items being sent to the backend
interface SaleItemInput {
  productId: number;
  quantity: number;
}

// Define the shape of the full Sale request
interface CreateSaleRequest {
  items: SaleItemInput[];
  discountValue: number;
  discountType: 'PERCENTAGE' | 'FIXED';
  taxValue: number;
  taxType: 'PERCENTAGE' | 'FIXED';
}

// Define the shape of the Sale response (matching your Prisma include)
interface SaleResponse {
  message: string;
  sale: {
    id: number;
    receiptNumber: string;
    totalAmount: number;
    tax: number;
    discount: number;
    grandTotal: number;
    createdAt: string;
    items: any[];
  };
}

export const SalesService = {
  /**
   * Creates a new sale and updates inventory
   * Matches your backend: exports.createSale
   */
  createSale: (saleData: CreateSaleRequest) => 
    api.post<SaleResponse>("/sales", saleData),

  /**
   * Fetches a single sale by ID for a receipt
   * Matches your backend: exports.getSaleById
   */
  getSaleById: (id: number) => 
    api.get(`/sales/${id}`),

  /**
   * Optional: Fetches all sales for a history report
   */
  getAllSales: () => 
    api.get("/sales"),
};