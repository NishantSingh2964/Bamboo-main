"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";

const CART_STORAGE_KEY = "vana-cart";
const EMPTY_CART: CartItem[] = [];
let cartState: CartItem[] = EMPTY_CART;
let isCartInitialized = false;
const listeners = new Set<() => void>();

export type CartProduct = {
  slug: string;
  name: string;
  price: number;
  category?: string;
  image?: string;
};

export type CartItem = CartProduct & {
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  isReady: boolean;
  itemCount: number;
  subtotal: number;
  addItem: (product: CartProduct, quantity?: number) => void;
  setQuantity: (slug: string, quantity: number) => void;
  removeItem: (slug: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    typeof item.slug === "string" &&
    typeof item.name === "string" &&
    typeof item.price === "number" &&
    Number.isFinite(item.price) &&
    item.price >= 0 &&
    typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    (item.category === undefined || typeof item.category === "string") &&
    (item.image === undefined || typeof item.image === "string")
  );
}

function readStoredCart(): CartItem[] {
  const serializedCart = window.localStorage.getItem(CART_STORAGE_KEY);
  if (!serializedCart) return [];

  try {
    const parsed: unknown = JSON.parse(serializedCart);
    if (!Array.isArray(parsed)) {
      console.error("Saved cart data is invalid: expected an array.");
      return [];
    }

    const validItems = parsed.filter(isCartItem);
    if (validItems.length !== parsed.length) {
      console.error("Saved cart data contained invalid items; invalid entries were ignored.");
    }
    return validItems;
  } catch (error) {
    console.error("Unable to read saved cart data.", error);
    return [];
  }
}

function emitChange() {
  listeners.forEach((listener) => listener());
}

function initializeCart() {
  if (isCartInitialized || typeof window === "undefined") return;
  isCartInitialized = true;
  try {
    cartState = readStoredCart();
  } catch (error) {
    console.error("Unable to access saved cart data.", error);
  }

  window.addEventListener("storage", (event) => {
    if (event.key !== CART_STORAGE_KEY && event.key !== null) return;
    try {
      cartState = readStoredCart();
      emitChange();
    } catch (error) {
      console.error("Unable to sync saved cart data.", error);
    }
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  initializeCart();
  return () => {
    listeners.delete(listener);
  };
}

function getItemsSnapshot() {
  return cartState;
}

function getServerItemsSnapshot() {
  return EMPTY_CART;
}

function getReadySnapshot() {
  return isCartInitialized;
}

function getServerReadySnapshot() {
  return false;
}

function saveCart(items: CartItem[]) {
  cartState = items;
  emitChange();
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Unable to save cart data.", error);
  }
}

function addItem(product: CartProduct, quantity = 1) {
  if (!product.slug || !product.name || !Number.isFinite(product.price) || product.price < 0) {
    throw new Error("Cannot add a cart item without a valid slug, name, and price.");
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Cart item quantity must be a positive whole number.");
  }

  const existingItem = cartState.find((item) => item.slug === product.slug);
  const updatedItems = existingItem
    ? cartState.map((item) =>
        item.slug === product.slug
          ? { ...item, ...product, quantity: item.quantity + quantity }
          : item,
      )
    : [...cartState, { ...product, quantity }];

  saveCart(updatedItems);
}

function setQuantity(slug: string, quantity: number) {
  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new Error("Cart item quantity must be a non-negative whole number.");
  }

  saveCart(
    quantity === 0
      ? cartState.filter((item) => item.slug !== slug)
      : cartState.map((item) => (item.slug === slug ? { ...item, quantity } : item)),
  );
}

function removeItem(slug: string) {
  saveCart(cartState.filter((item) => item.slug !== slug));
}

function clearCart() {
  saveCart([]);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribe, getItemsSnapshot, getServerItemsSnapshot);
  const isReady = useSyncExternalStore(subscribe, getReadySnapshot, getServerReadySnapshot);
  const value = useMemo<CartContextValue>(() => ({
    items,
    isReady,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce((total, item) => total + item.price * item.quantity, 0),
    addItem,
    setQuantity,
    removeItem,
    clearCart,
  }), [items, isReady]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider.");
  return context;
}
