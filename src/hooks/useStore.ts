import { useState, useEffect, useCallback } from "react";
import type { Product, Credit, ShopInfo } from "../types";

const PRODUCTS_KEY = "mbolo_products";
const CREDITS_KEY = "mbolo_credits";
const SHOP_INFO_KEY = "shopInfo";

const DEFAULT_PRODUCTS: Product[] = [
  { id: "1", name: "Savon Azur", price: 250, stock: 15, lowStockThreshold: 10 },
  { id: "2", name: "Boîte de sardines", price: 750, stock: 5, lowStockThreshold: 10 },
  { id: "3", name: "Crédit téléphone 1000F", price: 1000, stock: 100, lowStockThreshold: 20 },
  { id: "4", name: "Riz parfumé (1kg)", price: 850, stock: 25, lowStockThreshold: 15 },
  { id: "5", name: "Huile de palme (1L)", price: 1200, stock: 3, lowStockThreshold: 8 },
];

const DEFAULT_CREDITS: Credit[] = [
  { id: "1", customerName: "Mme Aminata Koné", amount: 3500, date: "2024-06-20", phone: "77 123 456" },
  { id: "2", customerName: "M. Ibrahim Diallo", amount: 2750, date: "2024-06-22" },
  { id: "3", customerName: "Mme Fatoumata Ba", amount: 8200, date: "2024-06-15", phone: "76 987 654" },
  { id: "4", customerName: "M. Ousmane Traoré", amount: 1500, date: "2024-06-23" },
  { id: "5", customerName: "Mme Aïssa Camara", amount: 4600, date: "2024-06-18", phone: "78 456 123" },
];

const DEFAULT_SHOP_INFO: ShopInfo = {
  name: "Mbolo Épicerie",
  address: "",
  phone: "",
  email: "",
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore parse errors
  }
  return fallback;
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage(PRODUCTS_KEY, DEFAULT_PRODUCTS)
  );

  useEffect(() => {
    saveToStorage(PRODUCTS_KEY, products);
  }, [products]);

  const addProduct = useCallback((product: Product) => {
    setProducts((prev) => [...prev, product]);
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const decrementStock = useCallback((id: string, quantity: number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, stock: Math.max(0, p.stock - quantity) } : p
      )
    );
  }, []);

  return { products, setProducts, addProduct, deleteProduct, decrementStock };
}

export function useCredits() {
  const [credits, setCredits] = useState<Credit[]>(() =>
    loadFromStorage(CREDITS_KEY, DEFAULT_CREDITS)
  );

  useEffect(() => {
    saveToStorage(CREDITS_KEY, credits);
  }, [credits]);

  const addCredit = useCallback((credit: Credit) => {
    setCredits((prev) => [...prev, credit]);
  }, []);

  const deleteCredit = useCallback((id: string) => {
    setCredits((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const updateCreditAmount = useCallback((id: string, newAmount: number) => {
    setCredits((prev) =>
      prev.map((c) => (c.id === id ? { ...c, amount: newAmount } : c))
    );
  }, []);

  return { credits, setCredits, addCredit, deleteCredit, updateCreditAmount };
}

export function useShopInfo() {
  const [shopInfo, setShopInfo] = useState<ShopInfo>(() =>
    loadFromStorage(SHOP_INFO_KEY, DEFAULT_SHOP_INFO)
  );

  const saveShopInfo = useCallback((info: ShopInfo) => {
    setShopInfo(info);
    saveToStorage(SHOP_INFO_KEY, info);
  }, []);

  return { shopInfo, setShopInfo, saveShopInfo };
}
