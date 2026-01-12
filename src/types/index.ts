export interface Category {
  id: number;
  name: string;
  _count?: {
    products: number;
  };
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  costPrice: number;    // Added from your schema
  currentStock: number; // Changed from 'stock' to 'currentStock'
  minStock: number;
  status: boolean;      // Added from your schema
  categoryId: number;
  category?: {
    id: number;
    name: string;
  };
  supplierId: number;
  supplier?: Supplier;
  createdAt: string;
}
export interface Supplier {
  id: number;
  name: string;
  contact: string;
  // Optional: you can add products: Product[] if you need it later
}