export async function getProducts(): Promise<Product[]> {
  const response = await axiosClient.get<Product[]>('/products/');
  return response.data;
}
import axiosClient from './axiosClient';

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
}

export async function addProduct(product: Product): Promise<Product> {
  const response = await axiosClient.post<Product>('/products/', product);
  return response.data;
}
