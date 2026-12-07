"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { priceLine } from "@/lib/pricing";
import type { CartLine, PricedLine, Selection, SiteConfig } from "@/lib/types";

interface Toast {
  id: number;
  name: string;
  image: string;
}

interface Ctx {
  config: SiteConfig;
  lines: CartLine[];
  priced: PricedLine[];
  count: number;
  ready: boolean;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (s: Selection, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  toast: Toast | null;
  bump: number;
}

const CartCtx = createContext<Ctx | null>(null);
const CLE = "banav-panier-v1";

export function CartProvider({ config, children }: { config: SiteConfig; children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [bump, setBump] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // panier conservé dans le navigateur (localStorage) : il survit à la fermeture du site
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CLE);
      if (raw) {
        const v = JSON.parse(raw) as CartLine[];
        if (Array.isArray(v)) setLines(v.filter((l) => l && l.id && l.selection).slice(0, 60));
      }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(CLE, JSON.stringify(lines));
  }, [lines, ready]);

  const priced = useMemo(() => lines.map((l) => priceLine(config, l)), [lines, config]);

  const add = useCallback(
    (s: Selection, qty = 1) => {
      const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      const line: CartLine = { id, selection: s, qty };
      const p = priceLine(config, line);
      setLines((ls) => {
        const same = ls.find((l) => JSON.stringify(l.selection) === JSON.stringify(s));
        return same ? ls.map((l) => (l === same ? { ...l, qty: Math.min(50, l.qty + qty) } : l)) : [...ls, line];
      });
      setToast({ id: Date.now(), name: p.name, image: p.image });
      setBump((b) => b + 1);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(null), 2600);
    },
    [config],
  );
  const setQty = useCallback((id: string, qty: number) => {
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.id !== id) : ls.map((l) => (l.id === id ? { ...l, qty: Math.min(50, qty) } : l))));
  }, []);
  const remove = useCallback((id: string) => setLines((ls) => ls.filter((l) => l.id !== id)), []);
  const clear = useCallback(() => setLines([]), []);
  const count = lines.reduce((a, l) => a + l.qty, 0);

  return (
    <CartCtx.Provider value={{ config, lines, priced, count, ready, open, setOpen, add, setQty, remove, clear, toast, bump }}>{children}</CartCtx.Provider>
  );
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart hors CartProvider");
  return c;
}
