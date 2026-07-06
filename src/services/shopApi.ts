import type { CreateOrderDto, Order, Product } from '../types/api';
import { apiFetch } from './apiClient';

export async function fetchProducts(): Promise<Product[]> {
  return apiFetch<Product[]>('/products', {}, true);
}

export async function createOrder(dto: CreateOrderDto): Promise<Order> {
  return apiFetch<Order>(
    '/orders',
    {
      method: 'POST',
      body: JSON.stringify(dto),
    },
    true,
  );
}

export async function fetchMyOrders(): Promise<Order[]> {
  return apiFetch<Order[]>('/orders/me', {}, true);
}
