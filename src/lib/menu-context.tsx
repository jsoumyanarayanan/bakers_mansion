"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { menu as builtIn, type Section } from "@/data/menu";
import { fetchMenu } from "@/data/menu-source";

type Ctx = { menu: Section[]; live: boolean };
const C = createContext<Ctx>({ menu: builtIn, live: false });

/**
 * Pages render the built-in printed menu first (fast, works offline, good for search engines),
 * then swap in the live menu from NEXT_PUBLIC_MENU_SOURCE (Google Sheet or database) when one is configured.
 */
export function MenuProvider({ children }: { children: React.ReactNode }) {
  const [live, setLive] = useState<Section[] | null>(null);
  useEffect(() => {
    let on = true;
    fetchMenu().then((m) => on && m && setLive(m));
    return () => {
      on = false;
    };
  }, []);
  const value = useMemo(() => ({ menu: live ?? builtIn, live: !!live }), [live]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useMenu() {
  const { menu, live } = useContext(C);
  const allItems = useMemo(() => menu.flatMap((s) => s.items.map((i) => ({ ...i, sectionId: s.id, sectionName: s.name }))), [menu]);
  return { menu, allItems, live };
}
