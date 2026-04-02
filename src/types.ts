export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Credit {
  id: string;
  customerName: string;
  amount: number;
  date: string;
  phone?: string;
}

export interface ShopInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
  logo?: string;
}

export type TabName = "dashboard" | "sales" | "products" | "credits" | "settings";
