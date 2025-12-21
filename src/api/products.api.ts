export async function getProducts(): Promise<Product[]> {
  const response = await axiosClient.get<Product[]>('/products/');
  return response.data;
}
import axiosClient from './axiosClient';

import type { Product as ReduxProduct } from '../features/ecommerce/productSlice';
export type Product = ReduxProduct;

export async function addProduct(product: Product): Promise<Product> {
  const response = await axiosClient.post<Product>('/products/', product);
  return response.data;
}
