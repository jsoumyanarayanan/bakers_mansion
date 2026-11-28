"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { itemById } from "@/data/menu";
import type { CartLine, Order } from "./types";

type Ctx = {
  ready: boolean;
  cart: CartLine[];
  count: number;
  add: (line: Omit<CartLine, "key">) => void;
  setQty: (key: string, qty: number) => void;
  qtyOf: (itemId: string) => number;
  decItem: (itemId: string) => void;
  clear: () => void;
  coupon: string;
  setCoupon: (c: string) => void;
  sheetItem: string | null;
  openItem: (id: string | null) => void;
  orders: Order[];
  saveOrder: (o: Order) => void;
};

const C = createContext<Ctx | null>(null);

const keyOf = (l: Omit<CartLine, "key">) =>
  [l.itemId, l.variantId ?? "", ...l.addons.map((a) => a.id + (a.text ? "=" + a.text : "")).sort(), l.notes ?? ""].join("|");

function load<T>(k: string, fallback: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function store(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* private mode */
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [coupon, setCoupon] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [sheetItem, setSheetItem] = useState<string | null>(null);

  useEffect(() => {
    setCart(load<CartLine[]>("bm.cart", []).filter((l) => itemById(l.itemId)));
    setOrders(load<Order[]>("bm.orders", []));
    setCoupon(load<string>("bm.coupon", ""));
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) store("bm.cart", cart);
  }, [cart, ready]);
  useEffect(() => {
    if (ready) store("bm.coupon", coupon);
  }, [coupon, ready]);

  const add = useCallback((line: Omit<CartLine, "key">) => {
    const key = keyOf(line);
    setCart((c) => {
      const ex = c.find((x) => x.key === key);
      if (ex) return c.map((x) => (x.key === key ? { ...x, qty: Math.min(50, x.qty + line.qty) } : x));
      return [...c, { ...line, key }];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setCart((c) => (qty <= 0 ? c.filter((x) => x.key !== key) : c.map((x) => (x.key === key ? { ...x, qty: Math.min(50, qty) } : x))));
  }, []);

  const qtyOf = useCallback((itemId: string) => cart.filter((l) => l.itemId === itemId).reduce((a, l) => a + l.qty, 0), [cart]);

  const decItem = useCallback((itemId: string) => {
    setCart((c) => {
      const lines = c.filter((l) => l.itemId === itemId);
      const last = lines[lines.length - 1];
      if (!last) return c;
      return last.qty <= 1 ? c.filter((x) => x.key !== last.key) : c.map((x) => (x.key === last.key ? { ...x, qty: x.qty - 1 } : x));
    });
  }, []);

  const saveOrder = useCallback((o: Order) => {
    setOrders((list) => {
      const next = [o, ...list.filter((x) => x.id !== o.id)].slice(0, 30);
      store("bm.orders", next);
      return next;
    });
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ready,
      cart,
      count: cart.reduce((a, l) => a + l.qty, 0),
      add,
      setQty,
      qtyOf,
      decItem,
      clear: () => {
        setCart([]);
        setCoupon("");
      },
      coupon,
      setCoupon,
      sheetItem,
      openItem: setSheetItem,
      orders,
      saveOrder,
    }),
    [ready, cart, add, setQty, qtyOf, decItem, coupon, sheetItem, orders, saveOrder],
  );

  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useStore() {
  const v = useContext(C);
  if (!v) throw new Error("useStore outside StoreProvider");
  return v;
}
