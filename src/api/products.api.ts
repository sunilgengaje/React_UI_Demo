
// Fetch product by ID (for Quick View)
export async function getProductById(productId: string) {
  const response = await axiosClient.get(`${API_BASE}/products/${productId}`);
  if (response.data && response.data.data) {
    return response.data.data;
  }
  return response.data;
}

import axiosClient from './axiosClient';

// Duplicate Product type for runtime compatibility (avoid 'import type' for Vite/esbuild)
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  purchasePrice: number;
  discount: number;
  description?: string;
  barcode: string;
  color?: string;
  is_set?: boolean;
  sizes?: string[];
  setCount?: number;
  sizeQuantities?: Record<string, number>;
  image?: string;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL ? `${import.meta.env.VITE_API_BASE_URL}/api` : 'http://localhost:1111/api';

// Fetch the latest product
export async function getLatestProduct() {
  const response = await axiosClient.get('http://localhost:1111/api/products-latest');
  return response.data;
}

export async function addProductApi(product: any) {
  const response = await axiosClient.post(`${API_BASE}/products`, product);
  return response.data;
}



// Fetch all products (legacy, used in AdminDashboard)
export async function getProducts(): Promise<Product[]> {
  const response = await axiosClient.get(`${API_BASE}/products`);
  // If your backend returns { status, data, message }, extract data
  if (response.data && response.data.data) {
    return response.data.data;
  }
  return response.data;
}

// Fetch all product barcodes for bulk printing
export async function getProductBarcodes(): Promise<Product[]> {
  const response = await axiosClient.get(`${API_BASE}/product-barcodes`);
  // If your backend returns { status, data, message }, extract data
  if (response.data && response.data.data) {
    return response.data.data;
  }
  return response.data;
}
