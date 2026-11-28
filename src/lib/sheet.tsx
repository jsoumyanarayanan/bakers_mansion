"use client";

import { createContext, useContext, useState } from "react";

type Ctx = { open: string | null; setOpen: (id: string | null) => void };
const C = createContext<Ctx>({ open: null, setOpen: () => {} });

/** Which menu item's WhatsApp sheet is open. */
export function SheetProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState<string | null>(null);
  return <C.Provider value={{ open, setOpen }}>{children}</C.Provider>;
}

export const useSheet = () => useContext(C);
