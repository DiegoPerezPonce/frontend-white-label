export interface LoginDto {
  email: string;
  password_raw: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  user: {
    id: number;
    email: string;
  };
}

export interface VerifySessionResponse {
  valid: true;
  user: {
    id: number;
    email: string;
  };
}

export interface AuthUser {
  id: number;
  email: string;
}

export interface StoredSession {
  accessToken: string;
  expiresAt: number;
  user: AuthUser;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price_cents: number;
  unit: string;
  is_available: boolean;
}

export interface CreateOrderItemDto {
  product_id: number;
  quantity: number;
}

export interface CreateOrderDto {
  items: CreateOrderItemDto[];
}

export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  unit: string;
  unit_price_cents: number;
  line_total_cents: number;
}

export interface Order {
  id: number;
  status: string;
  total_cents: number;
  created_at: string;
  items: OrderItem[];
}

export interface UserProfile {
  id: number;
  email: string;
  created_at: string;
}
