/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useMemo, useState } from 'react';

export interface CartItem {
  bookId: number;
  title: string;
  price: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  lastPage?: {
    pageNum: number;
    category: string;
  };
}

type CartBook = {
  bookId: number;
  title: string;
  price: number;
};

type CartContextValue = CartState & {
  addToCart: (book: CartBook) => void;
  removeFromCart: (bookId: number) => void;
  setLastPage: (pageNum: number, category: string) => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [lastPage, setLastPageState] = useState<CartState['lastPage']>(undefined);

  const addToCart = (book: CartBook) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.bookId === book.bookId);
      if (existing) {
        return prev.map((i) =>
          i.bookId === book.bookId
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }

      return [
        ...prev,
        {
          bookId: book.bookId,
          title: book.title,
          price: book.price,
          quantity: 1,
        },
      ];
    });
  };

  const removeFromCart = (bookId: number) => {
    setItems((prev) => prev.filter((i) => i.bookId !== bookId));
  };

  const setLastPage = (pageNum: number, category: string) => {
    setLastPageState({ pageNum, category });
  };

  const value = useMemo<CartContextValue>(
    () => ({ items, lastPage, addToCart, removeFromCart, setLastPage }),
    [items, lastPage]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}

